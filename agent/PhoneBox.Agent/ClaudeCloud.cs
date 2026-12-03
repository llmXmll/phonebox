using System.Net.Http.Headers;
using System.Text.Json;
using System.Text.RegularExpressions;

namespace PhoneBox.Agent;

/// <param name="Kind">"cloud" for a scheduled task that runs on claude.ai.</param>
public sealed record CloudTask(string Id, string Name, string? Cron, bool Enabled, long? NextRun, long? LastRun, string? LastStatus, string Kind = "cloud");

/// <param name="Status">running | waiting | idle | done | failed, from the session's own status.</param>
/// <param name="Live">The chat was active in the last few minutes.</param>
public sealed record CloudSession(string Id, string Title, string Status, long Updated, string? Where, string? Summary, bool Live);

/// <param name="Role">user | assistant | tool</param>
public sealed record LiveLine(string Role, string Text, long At);

public sealed record LiveChat(string Id, string Title, string Status, IReadOnlyList<LiveLine> Lines, long Updated);

public sealed record CloudSnapshot(
    IReadOnlyList<CloudTask> Tasks, IReadOnlyList<CloudSession> Sessions, LiveChat? Live, string Status, long Updated);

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
                Publish(_snap);
            }
            catch (OperationCanceledException) when (ct.IsCancellationRequested) { return; }
            catch (Exception e) { log.LogDebug(e, "Claude cloud: reading failed"); }
            await Task.Delay(wait, ct);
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
        return Note(new CloudSnapshot(_tasks, sessions, live, status, nowMs));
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

    private async Task<(int Code, string? Body)> GetAsync(string path, string beta, string token, string? org, CancellationToken ct)
    {
        try
        {
            using var req = new HttpRequestMessage(HttpMethod.Get, Api + path);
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
            status = snap.Status, tasks = snap.Tasks, sessions = snap.Sessions, live = snap.Live,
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
