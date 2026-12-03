using System.Net.Http.Headers;
using System.Text.Json;
using System.Text.RegularExpressions;

namespace PhoneBox.Agent;

/// <param name="Kind">"cloud" for a scheduled task that runs on claude.ai.</param>
/// <param name="Skipped">Paused for today from the phone ("Not today"); the agent turns it back on at midnight.</param>
public sealed record CloudTask(string Id, string Name, string? Cron, bool Enabled, long? NextRun, long? LastRun, string? LastStatus, string Kind = "cloud", bool Skipped = false);

/// <param name="Status">running | waiting | idle | done | failed, from the session's own status.</param>
/// <param name="Live">The chat was active in the last few minutes.</param>
public sealed record CloudSession(string Id, string Title, string Status, long Updated, string? Where, string? Summary, bool Live);

/// <param name="Role">user | assistant | tool</param>
public sealed record LiveLine(string Role, string Text, long At);

public sealed record LiveChat(string Id, string Title, string Status, IReadOnlyList<LiveLine> Lines, long Updated);

/// <summary>A heads-up on the phone a few minutes before a task with 🔔 in its name runs, with a Not today button. The
/// words come from here, so the phone shows them as they are.</summary>
public sealed record TaskPopup(string Id, string Name, long At, string Text, string Skip, string Ok);

public sealed record CloudSnapshot(
    IReadOnlyList<CloudTask> Tasks, IReadOnlyList<CloudSession> Sessions, LiveChat? Live, string Status, long Updated, TaskPopup? Popup = null);

/// <summary>
/// The Claude dock's cloud side: your scheduled tasks that run on claude.ai (the ones made in the Claude app, Claude Code
/// on the web or a project), your latest Claude Code chats (the desktop app's Code tab and the web), and the last lines of
/// the chat that is working right now. Read only, with the Claude Code sign-in the usage ring already uses (the same
/// token, the same api.anthropic.com, the same calls the claude command makes for /schedule and --teleport). Nothing is
/// started, changed or answered here.
/// It goes to the push store as <see cref="PushKey"/>, so the Claude dock's widgets show it with the panel the phone
/// already has. Names, titles and times always go; the chat's own words go only with Settings › Claude Code ›
/// "Show the conversation on the phone" on, like the session details do.
/// </summary>
public sealed partial class ClaudeCloud(ILogger<ClaudeCloud> log, ConfigStore config, PushStore? push = null) : BackgroundService
{
    public const string PushKey = "claude.cloud";
    internal const string Api = "https://api.anthropic.com";
    internal const string TriggersBeta = "ccr-triggers-2026-01-30";
    internal const string SessionsBeta = "ccr-byoc-2025-07-29";
    internal const int MaxSessions = 8;
    internal const int MaxLines = 8;
    internal const int MaxLineChars = 600;
    /// <summary>A chat counts as live when it changed this recently.</summary>
    internal const long LiveMs = 5 * 60_000;

    private static readonly string Home = Environment.GetFolderPath(Environment.SpecialFolder.UserProfile);
    private static readonly JsonSerializerOptions WebJson = new(JsonSerializerDefaults.Web);

    private volatile CloudSnapshot _snap = new([], [], null, "starting", 0);
    private string _pushed = "";
    private long _tasksAt;
    private IReadOnlyList<CloudTask> _tasks = [];
    private string? _lastLogged;
    private readonly SemaphoreSlim _poke = new(0, 1);

    private HttpClient? _http;
    internal HttpMessageHandler? HttpHandler { get; init; }
    private HttpClient Http => _http ??= NewHttp();

    /// <summary>For tests: the sign-in (access token, organization id) instead of the Keychain and ~/.claude.json.</summary>
    internal Func<(string? Token, string? Org, string? Problem)>? ReadSignIn { get; init; }

    public CloudSnapshot Snapshot() => _snap;

    private HttpClient NewHttp()
    {
        var http = new HttpClient(HttpHandler ?? new SocketsHttpHandler
        {
            ConnectCallback = (ctx, ct) => QuotaMonitor.ConnectIpv4First(ctx.DnsEndPoint, ct),
        }) { Timeout = TimeSpan.FromSeconds(15) };
        http.DefaultRequestHeaders.UserAgent.ParseAdd("PhoneBox/" + AppPaths.Version);
        return http;
    }

    protected override async Task ExecuteAsync(CancellationToken ct)
    {
        await Task.Delay(TimeSpan.FromSeconds(5), ct);
        while (!ct.IsCancellationRequested)
        {
            var wait = TimeSpan.FromSeconds(60);
            try
            {
                _snap = await TickAsync(DateTimeOffset.UtcNow.ToUnixTimeMilliseconds(), ct);
                // a chat is working: look again soon, so the phone follows it
                if (_snap.Live is { Status: "running" }) wait = TimeSpan.FromSeconds(8);
                else if (_snap.Sessions.Any(s => s.Live)) wait = TimeSpan.FromSeconds(20);
                // a 🔔 task is about to run: look every 30 s, so the heads-up comes on time and goes once it has run
                var soon = DateTimeOffset.UtcNow.ToUnixTimeMilliseconds() + PopupLeadMs + 60_000;
                if (_snap.Popup is not null || _snap.Tasks.Any(t => t.Name.Contains(Bell, StringComparison.Ordinal) && t.NextRun < soon))
                    wait = TimeSpan.FromSeconds(Math.Min(wait.TotalSeconds, 30));
                Publish(_snap);
            }
            catch (OperationCanceledException) when (ct.IsCancellationRequested) { return; }
            catch (Exception e) { log.LogDebug(e, "Claude cloud: reading failed"); }
            await _poke.WaitAsync(wait, ct);
        }
    }

    internal async Task<CloudSnapshot> TickAsync(long nowMs, CancellationToken ct)
    {
        var (token, org, problem) = config.Get().Claude.CloudDock ? (ReadSignIn ?? CachedSignIn)() : (null, null, "cloud-off");
        if (token is null) _tasks = [];
        if (token is null)
        {
            var mine = LocalSessions(LocalRoots(), nowMs, config.Get().Claude.ShareConversation);
            var first = mine.FirstOrDefault(s => s.Live);
            LiveChat? own = first is null ? null : new LiveChat(first.Id, first.Title, first.Status,
                config.Get().Claude.ShareConversation && _localTranscripts.TryGetValue(first.Id, out var f) ? FromTranscript(ClaudeTranscript.Read(f)) : [], first.Updated);
            return Note(new CloudSnapshot(_tasks, mine, own, problem ?? "signed-out", nowMs));
        }

        // the task list changes rarely: every 5 minutes, and right after a run time has passed
        var status = "ok";
        var dueAgain = _tasks.Any(t => t.NextRun is { } n && n < nowMs);
        if (nowMs - _tasksAt > 5 * 60_000 || dueAgain || _tasksAt == 0)
        {
            var (code, body) = await GetAsync("/v1/code/triggers?limit=100", TriggersBeta, token, org, ct);
            if (code == 200) { _tasks = ParseTriggers(body); _tasksAt = nowMs; }
            else status = "tasks " + code;
        }
        // "Not today" ends at midnight: turn those tasks back on (also after the computer slept through midnight)
        var skips = Skips.Load(SkipsPath);
        foreach (var (id, until) in skips.ToList())
        {
            if (until > nowMs) continue;
            var (ucode, _) = await SendAsync(HttpMethod.Post, "/v1/code/triggers/" + Uri.EscapeDataString(id), """{"enabled":true}""", TriggersBeta, token, org, ct);
            if (ucode is >= 200 and < 300 or 404) { skips.Remove(id); _tasksAt = 0; log.LogInformation("Claude cloud: a task paused for the day is back on"); }
        }
        Skips.Save(SkipsPath, skips);
        _tasks = _tasks.Select(t => skips.ContainsKey(t.Id) ? t with { Skipped = true } : t).ToList();

        var share = config.Get().Claude.ShareConversation;
        var (scode, sbody) = await GetAsync($"/v1/code/sessions?limit={MaxSessions + 4}", SessionsBeta, token, org, ct);
        if (scode != 200) (scode, sbody) = await GetAsync($"/v1/sessions?limit={MaxSessions + 4}", SessionsBeta, token, org, ct);
        IReadOnlyList<CloudSession> cloud = scode == 200 ? ParseSessions(sbody, nowMs) : [];
        if (scode != 200) status = status == "ok" ? "sessions " + scode : status + ", sessions " + scode;
        var sessions = Merge(cloud, LocalSessions(LocalRoots(), nowMs, share));

        LiveChat? live = null;
        var top = sessions.FirstOrDefault(s => s.Live);
        if (top is not null)
        {
            IReadOnlyList<LiveLine> lines = [];
            if (share && top.Id.StartsWith("local_", StringComparison.Ordinal))
            {
                if (_localTranscripts.TryGetValue(top.Id, out var file)) lines = FromTranscript(ClaudeTranscript.Read(file));
            }
            else if (share)
            {
                var id = Uri.EscapeDataString(top.Id);
                var (ecode, ebody) = await GetAsync($"/v1/code/sessions/{id}/events?limit=50", SessionsBeta, token, org, ct);
                if (ecode != 200) (ecode, ebody) = await GetAsync($"/v1/sessions/{id}/events?limit=50", SessionsBeta, token, org, ct);
                if (ecode == 200) lines = ParseEvents(ebody);
            }
            live = new LiveChat(top.Id, top.Title, top.Status, lines, top.Updated);
        }
        return Note(new CloudSnapshot(_tasks, sessions, live, status, nowMs, PopupFor(_tasks, nowMs)));
    }

    /// <summary>Logs a change of status once (never a token or a title).</summary>
    private CloudSnapshot Note(CloudSnapshot s)
    {
        if (s.Status != _lastLogged)
        {
            _lastLogged = s.Status;
            log.LogInformation("Claude cloud: {Status} ({Tasks} scheduled tasks, {Sessions} chats)", s.Status, s.Tasks.Count, s.Sessions.Count);
        }
        return s;
    }

    private Task<(int Code, string? Body)> GetAsync(string path, string beta, string token, string? org, CancellationToken ct) =>
        SendAsync(HttpMethod.Get, path, null, beta, token, org, ct);

    private async Task<(int Code, string? Body)> SendAsync(HttpMethod method, string path, string? json, string beta, string token, string? org, CancellationToken ct)
    {
        try
        {
            using var req = new HttpRequestMessage(method, Api + path);
            if (json is not null) req.Content = new StringContent(json, System.Text.Encoding.UTF8, "application/json");
            req.Headers.Authorization = new AuthenticationHeaderValue("Bearer", token);
            req.Headers.Add("anthropic-version", "2023-06-01");
            req.Headers.Add("anthropic-beta", beta);
            if (!string.IsNullOrEmpty(org)) req.Headers.Add("x-organization-uuid", org);
            using var res = await Http.SendAsync(req, ct);
            var body = res.IsSuccessStatusCode ? await res.Content.ReadAsStringAsync(ct) : null;
            return ((int)res.StatusCode, body);
        }
        catch (OperationCanceledException) when (ct.IsCancellationRequested) { throw; }
        catch (Exception) { return (0, null); }
    }

    /// <summary>Puts the snapshot in the push store when it changed, with the panel's look so the widgets follow it.</summary>
    private void Publish(CloudSnapshot snap)
    {
        if (push is null) return;
        var display = config.Get().Display;
        var look = new { theme = display?.Theme ?? "default", accent = display?.Accent ?? "" };
        var value = JsonSerializer.SerializeToElement(new
        {
            status = snap.Status, tasks = snap.Tasks, sessions = snap.Sessions, live = snap.Live, popup = snap.Popup,
            share = config.Get().Claude.ShareConversation, look,
        }, WebJson);
        var text = value.GetRawText();
        if (text == _pushed) return;
        if (push.Set(PushKey, value, null) is { } error) log.LogDebug("Claude cloud not pushed: {Error}", error);
        else _pushed = text;
    }

    // ---------- the desktop app's Code tab (local chats) ----------

    /// <summary>Transcript file of each local chat seen on the last pass (local id → ~/.claude/projects/…/&lt;cli id&gt;.jsonl).</summary>
    private readonly Dictionary<string, string> _localTranscripts = new(StringComparer.Ordinal);

    /// <summary>Where the desktop app keeps one JSON file per Code tab chat: claude-code-sessions/&lt;account&gt;/&lt;org&gt;/local_*.json.</summary>
    internal static IEnumerable<string> LocalRoots()
    {
        if (OperatingSystem.IsMacOS()) yield return Path.Combine(Home, "Library", "Application Support", "Claude", "claude-code-sessions");
        else if (OperatingSystem.IsWindows()) yield return Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData), "Claude", "claude-code-sessions");
        else yield return Path.Combine(Home, ".config", "Claude", "claude-code-sessions");
    }

    /// <summary>
    /// The desktop app's Code tab chats, newest first. The app keeps no "running" flag on disk, so a chat counts as
    /// running while its transcript is being written (changed in the last 90 s), and as waiting while it waits on you.
    /// Titles and folders always; the app's one-line summary of the last turn only with the conversation shared.
    /// </summary>
    internal IReadOnlyList<CloudSession> LocalSessions(IEnumerable<string> roots, long nowMs, bool share, string? claudeDir = null)
    {
        var list = new List<CloudSession>();
        _localTranscripts.Clear();
        foreach (var root in roots)
        {
            if (!Directory.Exists(root)) continue;
            List<FileInfo> files;
            try
            {
                files = new DirectoryInfo(root).EnumerateFiles("local_*.json", new EnumerationOptions
                {
                    RecurseSubdirectories = true, MaxRecursionDepth = 3, IgnoreInaccessible = true, AttributesToSkip = FileAttributes.ReparsePoint,
                }).OrderByDescending(f => f.LastWriteTimeUtc).Take(MaxSessions * 3).ToList();
            }
            catch (Exception ex) when (ex is IOException or UnauthorizedAccessException) { continue; }
            foreach (var f in files)
            {
                try
                {
                    using var doc = JsonDocument.Parse(File.ReadAllText(f.FullName));
                    if (ParseLocal(doc.RootElement, Path.GetFileNameWithoutExtension(f.Name), nowMs, share, claudeDir) is { } s) list.Add(s);
                }
                catch (Exception ex) when (ex is IOException or UnauthorizedAccessException or JsonException) { }
            }
        }
        return list.OrderByDescending(x => x.Updated).Take(MaxSessions).ToList();
    }

    private CloudSession? ParseLocal(JsonElement e, string fileId, long nowMs, bool share, string? claudeDir)
    {
        if (e.ValueKind != JsonValueKind.Object) return null;
        if (e.TryGetProperty("isArchived", out var arch) && arch.ValueKind == JsonValueKind.True) return null;
        var id = Str(e, "sessionId") ?? fileId;
        if (!SessionId().IsMatch(id)) return null;
        var updated = Time(e, "lastActivityAt") ?? Time(e, "createdAt") ?? 0;

        // its transcript: named after the Claude Code session id (the newest one when it changed), not the app's id
        string? transcript = null;
        foreach (var key in new[] { "lastAssistantCliSessionId", "cliSessionId" })
            if (Str(e, key) is { } cli && ClaudeTranscript.FindFile(cli, claudeDir: claudeDir) is { } path) { transcript = path; break; }
        if (transcript is not null)
        {
            _localTranscripts[id] = transcript;
            try
            {
                var written = new DateTimeOffset(File.GetLastWriteTimeUtc(transcript)).ToUnixTimeMilliseconds();
                if (written > updated) updated = written;
            }
            catch (Exception ex) when (ex is IOException or UnauthorizedAccessException) { }
        }

        string? category = null, detail = null;
        var needsAction = false;
        if (e.TryGetProperty("postTurnSummary", out var pts) && pts.ValueKind == JsonValueKind.Object)
        {
            category = Str(pts, "status_category");
            detail = Str(pts, "status_detail");
            needsAction = pts.TryGetProperty("needs_action", out var na) && na.ValueKind == JsonValueKind.True;
        }
        var waiting = e.TryGetProperty("interruptedAwaitingPerson", out var wait) && wait.ValueKind is not (JsonValueKind.Null or JsonValueKind.Undefined);
        var status = waiting ? "waiting"
            : nowMs - updated < 90_000 ? "running"
            : needsAction || category is "need_input" or "blocked" ? "waiting"
            : category is "failed" ? "failed"
            : "idle";
        var folder = Str(e, "cwd") is { } cwd ? Path.GetFileName(cwd.TrimEnd('/', '\\')) : null;
        return new CloudSession(id, Clip(Str(e, "title"), 80) ?? "Untitled chat", status, updated,
            string.IsNullOrEmpty(folder) ? "Desktop" : folder, share ? Clip(detail, 160) : null,
            status is "running" || status == "waiting" && nowMs - updated < 30 * 60_000);
    }

    /// <summary>Cloud and local chats in one list, newest first.</summary>
    internal static IReadOnlyList<CloudSession> Merge(IReadOnlyList<CloudSession> cloud, IReadOnlyList<CloudSession> local) =>
        cloud.Concat(local).OrderByDescending(s => s.Live).ThenByDescending(s => s.Updated).Take(MaxSessions).ToList();

    /// <summary>A transcript's last messages and tool steps as one list of lines, oldest first.</summary>
    internal static IReadOnlyList<LiveLine> FromTranscript(ConversationView view) =>
        view.Messages.Select(m => new LiveLine(m.Role, Clip(m.Text, MaxLineChars) ?? "", m.At))
            .Concat(view.Steps.Select(s => new LiveLine("tool", s.Detail is { Length: > 0 } d ? s.Tool + " · " + d : s.Tool, s.At)))
            .Where(l => l.Text.Length > 0).OrderBy(l => l.At).TakeLast(MaxLines).ToList();

    // ---------- actions from the phone: run a task now, or pause it for today ----------

    /// <summary>Where the agent remembers the tasks it paused for today (task id → when to turn it back on).</summary>
    internal string SkipsPath { get; init; } = Path.Combine(AppPaths.ConfigDir, "claude-skips.json");

    [GeneratedRegex("^trig_[A-Za-z0-9]{8,64}$")]
    internal static partial Regex TaskId();

    /// <summary>
    /// "run" starts a scheduled task now; "skip" pauses it until the next local midnight, then the agent turns it back on;
    /// "unskip" undoes that. Only a task in the list the agent read is touched. Null when it worked, else what went wrong.
    /// </summary>
    public async Task<string?> ActAsync(string? id, string? action, CancellationToken ct, long? nowMs = null)
    {
        if (id is null || !TaskId().IsMatch(id) || _tasks.All(t => t.Id != id)) return "not a scheduled task";
        if (action is not ("run" or "skip" or "unskip")) return "unknown action";
        var (token, org, problem) = config.Get().Claude.CloudDock ? (ReadSignIn ?? CachedSignIn)() : (null, null, "cloud-off");
        if (token is null) return problem ?? "signed-out";
        var path = "/v1/code/triggers/" + Uri.EscapeDataString(id);
        var now = nowMs ?? DateTimeOffset.UtcNow.ToUnixTimeMilliseconds();
        int code;
        if (action == "run") (code, _) = await SendAsync(HttpMethod.Post, path + "/run", "{}", TriggersBeta, token, org, ct);
        else
        {
            var skip = action == "skip";
            (code, _) = await SendAsync(HttpMethod.Post, path, skip ? """{"enabled":false}""" : """{"enabled":true}""", TriggersBeta, token, org, ct);
            if (code == 405) (code, _) = await SendAsync(HttpMethod.Patch, path, skip ? """{"enabled":false}""" : """{"enabled":true}""", TriggersBeta, token, org, ct);
            if (code is >= 200 and < 300)
            {
                var skips = Skips.Load(SkipsPath);
                if (skip) skips[id] = NextMidnight(now); else skips.Remove(id);
                Skips.Save(SkipsPath, skips);
            }
        }
        log.LogInformation("Claude cloud: {Action} a scheduled task: {Code}", action, code);
        if (code is < 200 or >= 300) return "claude.ai answered " + code;
        _tasksAt = 0;
        try { if (_poke.CurrentCount == 0) _poke.Release(); } catch (SemaphoreFullException) { } // read the list again now, so the phone shows the change
        return null;
    }

    // ---------- the inbox page: send a reply the evening triage drafted, with one tap on the phone ----------

    public const string InboxKey = "inbox.triage";
    public const string InboxSentKey = "inbox.sent";
    /// <summary>The scheduled task on claude.ai that sends a draft, by name: a task of its own, else the evening triage,
    /// whose prompt has a send mode for a run started with "SEND thread=… draft=…".</summary>
    internal static readonly string[] InboxSendTasks = ["phonebox inbox send", "evening inbox triage"];
    private readonly Dictionary<string, long> _inboxSent = [];

    [GeneratedRegex("^[A-Za-z0-9_-]{6,100}$")]
    internal static partial Regex MailId();

    /// <summary>
    /// Sends the drafted reply of one mail on the inbox page. Only a mail in the list the Admin Chat reader put in the push
    /// store (inbox.triage) with a draft id is taken, each at most once every 10 minutes. The agent sends nothing itself:
    /// it starts the send task on claude.ai (see <see cref="InboxSendTasks"/>) with the mail's thread and draft id, and that
    /// task sends the draft exactly as written, from Gmail, after checking it is still open on the "Daher Inbox Triage" page.
    /// </summary>
    public async Task<string?> SendInboxAsync(string? thread, CancellationToken ct, long? nowMs = null)
    {
        if (push is null || thread is null || !MailId().IsMatch(thread)) return "not a mail";
        var now = nowMs ?? DateTimeOffset.UtcNow.ToUnixTimeMilliseconds();
        string? draft = null;
        if (push.Get(InboxKey)?.Data is { ValueKind: JsonValueKind.Object } box && box.TryGetProperty("items", out var items) && items.ValueKind == JsonValueKind.Array)
            foreach (var it in items.EnumerateArray())
                if (Str(it, "id") == thread) { draft = Str(it, "draftId"); break; }
        if (draft is null || !MailId().IsMatch(draft)) return "no draft for this mail";
        lock (_inboxSent)
            if (_inboxSent.TryGetValue(thread, out var at) && now - at < 10 * 60_000) return "already sent";
        var task = InboxSendTasks.Select(n => _tasks.FirstOrDefault(t => t.Name.Contains(n, StringComparison.OrdinalIgnoreCase))).FirstOrDefault(t => t is not null);
        if (task is null) return "no send task";
        var (token, org, problem) = config.Get().Claude.CloudDock ? (ReadSignIn ?? CachedSignIn)() : (null, null, "cloud-off");
        if (token is null) return problem ?? "signed-out";
        var body = JsonSerializer.Serialize(new { text = $"SEND thread={thread} draft={draft}" });
        var (code, _) = await SendAsync(HttpMethod.Post, "/v1/code/triggers/" + Uri.EscapeDataString(task.Id) + "/run", body, TriggersBeta, token, org, ct);
        log.LogInformation("Claude cloud: inbox send started: {Code}", code);
        if (code is < 200 or >= 300) return "claude.ai answered " + code;
        Dictionary<string, object> sent;
        lock (_inboxSent)
        {
            _inboxSent[thread] = now;
            foreach (var old in _inboxSent.Where(kv => now - kv.Value > 24 * 3600_000).Select(kv => kv.Key).ToList()) _inboxSent.Remove(old);
            sent = _inboxSent.ToDictionary(kv => kv.Key, kv => (object)new { state = "sent", at = kv.Value });
        }
        push.Set(InboxSentKey, JsonSerializer.SerializeToElement(sent, WebJson), 24 * 3600);
        return null;
    }

    internal const string Bell = "🔔";
    internal const long PopupLeadMs = 5 * 60_000;

    /// <summary>The heads-up for the first task marked with 🔔 that runs in the next 5 minutes, or null.</summary>
    internal static TaskPopup? PopupFor(IReadOnlyList<CloudTask> tasks, long nowMs)
    {
        var t = tasks.Where(x => x.Enabled && !x.Skipped && x.Name.Contains(Bell, StringComparison.Ordinal)
                && x.NextRun is { } n && n > nowMs && n - nowMs <= PopupLeadMs)
            .OrderBy(x => x.NextRun).FirstOrDefault();
        if (t is null) return null;
        var name = t.Name.Replace(Bell, "", StringComparison.Ordinal).Trim();
        var mins = Math.Max(1, (int)Math.Round((t.NextRun!.Value - nowMs) / 60_000.0));
        return new TaskPopup(t.Id, name, t.NextRun.Value, $"Runs in {mins} min. Skip it for today?", "Not today", "Let it run");
    }

    /// <summary>The next local midnight after <paramref name="nowMs"/>, in milliseconds.</summary>
    internal static long NextMidnight(long nowMs)
    {
        var local = DateTimeOffset.FromUnixTimeMilliseconds(nowMs).ToLocalTime();
        var midnight = new DateTime(local.Year, local.Month, local.Day, 0, 0, 0, DateTimeKind.Local).AddDays(1);
        return new DateTimeOffset(midnight).ToUnixTimeMilliseconds();
    }

    internal static class Skips
    {
        public static Dictionary<string, long> Load(string path)
        {
            try
            {
                if (File.Exists(path) && JsonSerializer.Deserialize<Dictionary<string, long>>(File.ReadAllText(path)) is { } d)
                    return d.Where(kv => TaskId().IsMatch(kv.Key)).ToDictionary(kv => kv.Key, kv => kv.Value);
            }
            catch (Exception ex) when (ex is IOException or UnauthorizedAccessException or JsonException) { }
            return [];
        }

        public static void Save(string path, Dictionary<string, long> skips)
        {
            try
            {
                if (skips.Count == 0) { if (File.Exists(path)) File.Delete(path); return; }
                Directory.CreateDirectory(Path.GetDirectoryName(path)!);
                File.WriteAllText(path, JsonSerializer.Serialize(skips));
            }
            catch (Exception ex) when (ex is IOException or UnauthorizedAccessException) { }
        }
    }

    // ---------- the sign-in ----------

    /// <summary>Claude Code's access token (the credentials file, or on macOS the Keychain item, whichever is newer) and
    /// the organization id from ~/.claude.json. Values never leave this method except into the request headers.</summary>
    private (string? Token, string? Org, string? Problem, long ReadAt) _signIn;

    /// <summary>The sign-in, read again at most every 5 minutes (each read on macOS starts the security tool), and at once
    /// after a refused call so a renewed token is picked up.</summary>
    private (string? Token, string? Org, string? Problem) CachedSignIn()
    {
        var now = Environment.TickCount64;
        if (_signIn.ReadAt == 0 || now - _signIn.ReadAt > 5 * 60_000 || _snap.Status.Contains("401") || _snap.Status.Contains("403"))
        {
            var (t, o, p) = SignIn();
            _signIn = (t, o, p, now);
        }
        return (_signIn.Token, _signIn.Org, _signIn.Problem);
    }

    private static (string? Token, string? Org, string? Problem) SignIn()
    {
        string? file = null;
        try
        {
            var path = Path.Combine(Home, ".claude", ".credentials.json");
            if (File.Exists(path)) file = File.ReadAllText(path);
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException) { }
        string? keychain = null;
#if !WINDOWS
        if (OperatingSystem.IsMacOS())
            keychain = Sh.Run("security", "find-generic-password", "-s", "Claude Code-credentials", "-w")?.Trim();
#endif
        var json = QuotaMonitor.PickCredentials(file, keychain);
        var (token, expires) = TokenOf(json);
        if (token is null) return (null, null, "signed-out");
        if (expires > 0 && expires < DateTimeOffset.UtcNow.ToUnixTimeMilliseconds()) return (null, null, "token-expired");
        return (token, OrgOf(Path.Combine(Home, ".claude.json")), null);
    }

    internal static (string? Token, long Expires) TokenOf(string? json)
    {
        if (string.IsNullOrEmpty(json)) return (null, 0);
        try
        {
            using var doc = JsonDocument.Parse(json);
            if (doc.RootElement.ValueKind != JsonValueKind.Object
                || !doc.RootElement.TryGetProperty("claudeAiOauth", out var o) || o.ValueKind != JsonValueKind.Object) return (null, 0);
            var t = Str(o, "accessToken");
            var e = o.TryGetProperty("expiresAt", out var x) && x.ValueKind == JsonValueKind.Number && x.TryGetInt64(out var ms) ? ms : 0;
            return (string.IsNullOrEmpty(t) ? null : t, e);
        }
        catch (JsonException) { return (null, 0); }
    }

    internal static string? OrgOf(string claudeJsonPath)
    {
        try
        {
            if (!File.Exists(claudeJsonPath)) return null;
            using var doc = JsonDocument.Parse(File.ReadAllText(claudeJsonPath));
            return doc.RootElement.ValueKind == JsonValueKind.Object
                && doc.RootElement.TryGetProperty("oauthAccount", out var a) && a.ValueKind == JsonValueKind.Object
                ? Str(a, "organizationUuid") : null;
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException or JsonException) { return null; }
    }

    // ---------- parsing (shapes are not documented, so every field is optional) ----------

    private static IEnumerable<JsonElement> Items(JsonElement root) =>
        root.ValueKind == JsonValueKind.Array ? root.EnumerateArray()
        : root.ValueKind == JsonValueKind.Object && root.TryGetProperty("data", out var d) && d.ValueKind == JsonValueKind.Array ? d.EnumerateArray()
        : [];

    internal static IReadOnlyList<CloudTask> ParseTriggers(string? json)
    {
        var list = new List<CloudTask>();
        if (string.IsNullOrWhiteSpace(json)) return list;
        try
        {
            using var doc = JsonDocument.Parse(json);
            foreach (var t in Items(doc.RootElement))
            {
                if (t.ValueKind != JsonValueKind.Object || Str(t, "id") is not { } id) continue;
                var ended = !string.IsNullOrEmpty(Str(t, "ended_reason"));
                var enabled = !(t.TryGetProperty("enabled", out var en) && en.ValueKind == JsonValueKind.False) && !ended;
                long? last = null; string? lastStatus = null;
                if (t.TryGetProperty("last_run", out var lr) && lr.ValueKind == JsonValueKind.Object)
                {
                    last = Time(lr, "fired_at");
                    lastStatus = RunStatus(Str(lr, "status"));
                }
                last ??= Time(t, "last_fired_at");
                list.Add(new CloudTask(id, Str(t, "name") ?? "Scheduled task", CronOnly(Str(t, "cron_expression")), enabled,
                    enabled ? Time(t, "next_run_at") ?? Time(t, "run_once_at") : null, last, lastStatus));
            }
        }
        catch (JsonException) { }
        list.Sort((a, b) => (a.NextRun ?? long.MaxValue).CompareTo(b.NextRun ?? long.MaxValue) is var r && r != 0 ? r
            : string.Compare(a.Name, b.Name, StringComparison.OrdinalIgnoreCase));
        return list;
    }

    /// <summary>"CRON_TZ=Asia/Kolkata 30 17 * * 1-6" → "30 17 * * 1-6".</summary>
    internal static string? CronOnly(string? cron) =>
        cron is null ? null : cron.StartsWith("CRON_TZ=", StringComparison.Ordinal) && cron.IndexOf(' ') is var i and > 0 ? cron[(i + 1)..] : cron;

    internal static string? RunStatus(string? s) => s?.ToUpperInvariant() switch
    {
        null or "" => null,
        var x when x.Contains("SUCCEEDED") => "ok",
        var x when x.Contains("FAILED") => "failed",
        var x when x.Contains("RUNNING") || x.Contains("PENDING") => "running",
        _ => null,
    };

    internal static IReadOnlyList<CloudSession> ParseSessions(string? json, long nowMs)
    {
        var list = new List<CloudSession>();
        if (string.IsNullOrWhiteSpace(json)) return list;
        try
        {
            using var doc = JsonDocument.Parse(json);
            var root = doc.RootElement;
            // GET /v1/sessions may wrap the page once more ({ccr: {data: [...]}})
            if (root.ValueKind == JsonValueKind.Object && root.TryGetProperty("ccr", out var ccr)) root = ccr;
            foreach (var s in Items(root))
            {
                if (s.ValueKind != JsonValueKind.Object || Str(s, "id") is not { } id || !SessionId().IsMatch(id)) continue;
                var updated = Time(s, "last_event_at") ?? Time(s, "updated_at") ?? Time(s, "last_activity_at") ?? Time(s, "created_at") ?? 0;
                var status = SessionStatus(Str(s, "worker_status") ?? Str(s, "session_status") ?? Str(s, "status"), Str(s, "status_bucket") ?? Str(s, "status"));
                string? summary = null;
                if (s.TryGetProperty("post_turn_summary", out var pts) && pts.ValueKind == JsonValueKind.Object)
                    summary = Clip(Str(pts, "recent_action"), 160);
                var where = Str(s, "origin") switch { "desktop_app" => "Desktop", "web" => "Web", "cli" => "Terminal", null => "Cloud", var o => o };
                var live = status is "running" or "waiting" || nowMs - updated < LiveMs && status != "done";
                list.Add(new CloudSession(id, Clip(Str(s, "title"), 80) ?? "Untitled chat", status, updated, where, summary, live));
            }
        }
        catch (JsonException) { }
        return list.OrderByDescending(x => x.Updated).Take(MaxSessions).ToList();
    }

    internal static string SessionStatus(string? status, string? bucket)
    {
        var s = (status ?? "").ToUpperInvariant() + " " + (bucket ?? "").ToUpperInvariant();
        if (s.Contains("RUNNING") || s.Contains("WORKING")) return "running";
        if (s.Contains("REQUIRES_ACTION") || s.Contains("BLOCKED") || s.Contains("NEED")) return "waiting";
        if (s.Contains("FAIL") || s.Contains("ERROR")) return "failed";
        if (s.Contains("COMPLETED") || s.Contains("ARCHIVED") || s.Contains("TERMINATED")) return "done";
        return "idle";
    }

    /// <summary>The last few things said in a chat, from its event log: user and assistant text, and the name of each
    /// tool Claude used (never its input). Events are Claude Code's own messages, possibly under data/payload.</summary>
    internal static IReadOnlyList<LiveLine> ParseEvents(string? json)
    {
        var lines = new List<LiveLine>();
        if (string.IsNullOrWhiteSpace(json)) return lines;
        try
        {
            using var doc = JsonDocument.Parse(json);
            foreach (var raw in Items(doc.RootElement))
            {
                var e = raw;
                foreach (var wrap in new[] { "payload", "event", "data" })
                    if (e.ValueKind == JsonValueKind.Object && e.TryGetProperty(wrap, out var inner) && inner.ValueKind == JsonValueKind.Object) { e = inner; break; }
                if (e.ValueKind != JsonValueKind.Object) continue;
                var type = Str(e, "type");
                if (type is not ("user" or "assistant")) continue;
                var at = Time(raw, "created_at") ?? Time(e, "timestamp") ?? Time(raw, "timestamp") ?? 0;
                if (!e.TryGetProperty("message", out var msg) || msg.ValueKind != JsonValueKind.Object
                    || !msg.TryGetProperty("content", out var content)) continue;
                if (content.ValueKind == JsonValueKind.String)
                {
                    Add(lines, type, content.GetString(), at);
                    continue;
                }
                if (content.ValueKind != JsonValueKind.Array) continue;
                foreach (var c in content.EnumerateArray())
                {
                    if (c.ValueKind != JsonValueKind.Object) continue;
                    switch (Str(c, "type"))
                    {
                        case "text": Add(lines, type, Str(c, "text"), at); break;
                        case "tool_use": if (Str(c, "name") is { } tool) lines.Add(new LiveLine("tool", ToolLabel(tool), at)); break;
                    }
                }
            }
        }
        catch (JsonException) { }
        return lines.TakeLast(MaxLines).ToList();
    }

    private static void Add(List<LiveLine> lines, string role, string? text, long at)
    {
        if (string.IsNullOrWhiteSpace(text)) return;
        text = SystemTags().Replace(text, "").Trim();
        if (text.Length == 0 || role == "user" && text.StartsWith('<')) return; // tool results, reminders, commands
        lines.Add(new LiveLine(role, Clip(text, MaxLineChars)!, at));
    }

    /// <summary>A tool's name as a person reads it: "mcp__github__create_pr" → "github: create pr".</summary>
    internal static string ToolLabel(string tool)
    {
        if (tool.StartsWith("mcp__", StringComparison.Ordinal))
        {
            var parts = tool[5..].Split("__", 2);
            return parts.Length == 2 ? parts[0].Replace('_', ' ') + ": " + parts[1].Replace('_', ' ') : tool[5..];
        }
        return tool;
    }

    private static string? Clip(string? s, int max) =>
        string.IsNullOrWhiteSpace(s) ? null : (s = s.Trim()).Length > max ? s[..(max - 1)].TrimEnd() + "…" : s;

    private static string? Str(JsonElement e, string key) =>
        e.ValueKind == JsonValueKind.Object && e.TryGetProperty(key, out var v) && v.ValueKind == JsonValueKind.String
        && !string.IsNullOrWhiteSpace(v.GetString()) ? v.GetString()!.Trim() : null;

    private static long? Time(JsonElement e, string key)
    {
        if (e.ValueKind != JsonValueKind.Object || !e.TryGetProperty(key, out var v)) return null;
        if (v.ValueKind == JsonValueKind.Number && v.TryGetInt64(out var n)) return n < 1_000_000_000_000 ? n * 1000 : n;
        if (v.ValueKind == JsonValueKind.String && DateTimeOffset.TryParse(v.GetString(), System.Globalization.CultureInfo.InvariantCulture,
                System.Globalization.DateTimeStyles.AssumeUniversal, out var d)) return d.ToUnixTimeMilliseconds();
        return null;
    }

    [GeneratedRegex("^((session|cse)_[A-Za-z0-9]{8,64}|local_[A-Za-z0-9-]{8,64})$")]
    internal static partial Regex SessionId();

    [GeneratedRegex("<(system-reminder|command-[a-z]+|local-command-[a-z]+)>.*?</\\1>", RegexOptions.Singleline)]
    private static partial Regex SystemTags();

    // ---------- open a chat in the Claude app ----------

    /// <summary>
    /// Where a chat opens: a desktop Code tab chat (local_…) in the Claude app (claude://claude.ai/epitaxy/&lt;id&gt;, the
    /// app's own link), a cloud chat (session_… or a project thread's cse_…, the same session) on claude.ai/code.
    /// Null for anything that isn't a chat id, so nothing else can be opened from the phone.
    /// </summary>
    internal static string? DeepLink(string? id)
    {
        if (id is null || !SessionId().IsMatch(id)) return null;
        if (id.StartsWith("local_", StringComparison.Ordinal)) return "claude://claude.ai/epitaxy/" + id;
        if (id.StartsWith("cse_", StringComparison.Ordinal)) id = "session_" + id[4..];
        return "https://claude.ai/code/" + id;
    }

    /// <summary>Opens the chat on this Mac (macOS only; the id is checked, open(1) gets the link as one argument).</summary>
    public static bool Open(string? id)
    {
        if (DeepLink(id) is not { } link || !OperatingSystem.IsMacOS()) return false;
        var start = new System.Diagnostics.ProcessStartInfo("/usr/bin/open") { UseShellExecute = false };
        start.ArgumentList.Add(link);
        using var p = System.Diagnostics.Process.Start(start);
        return p is not null;
    }

    /// <summary>Brings the Claude app to the front (for a chat that has no link, such as one in the terminal).</summary>
    public static bool OpenApp()
    {
        if (!OperatingSystem.IsMacOS()) return false;
        var start = new System.Diagnostics.ProcessStartInfo("/usr/bin/open") { UseShellExecute = false };
        start.ArgumentList.Add("-a");
        start.ArgumentList.Add("Claude");
        using var p = System.Diagnostics.Process.Start(start);
        return p is not null;
    }
}
