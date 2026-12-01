using System.Text.Json;

namespace PhoneBox.Agent;

public sealed record ClaudeScheduledTask(
    string Id, string Name, string? Description, string? Cron, bool Enabled, long? NextRun, long? LastRun);

public sealed record ClaudeScheduleSnapshot(IReadOnlyList<ClaudeScheduledTask> Tasks, long Updated, bool Found);

/// <summary>
/// The scheduled tasks of the Claude desktop app (its Code tab and Cowork), for the Claude tasks widget. Read only, from
/// this computer's disk; nothing is sent anywhere and no task is started or changed.
///  - Each task's prompt lives in ~/.claude/scheduled-tasks/&lt;task-name&gt;/SKILL.md (or under CLAUDE_CONFIG_DIR), with
///    `name` and `description` in its front matter.
///  - The schedule (cronExpression, enabled, lastRunAt) is kept by the app in scheduled-tasks.json files under its
///    Application Support folder. Their shape is not documented, so any object or array holding those fields is read.
/// The next run is worked out here from the cron expression, in local time, as the app does.
/// The list also goes to the push store as <see cref="PushKey"/> whenever it changes, so a Custom HTML widget (the
/// Claude dock template's) shows it with the panel the phone already has. Only names, descriptions and times go
/// there, never a task's prompt, plus the panel's theme and accent colour so the widget can follow them.
/// </summary>
public sealed class ClaudeSchedules(ILogger<ClaudeSchedules> log, PushStore? push = null, ConfigStore? config = null) : BackgroundService
{
    public const string PushKey = "claude.tasks";
    private static readonly string Home = Environment.GetFolderPath(Environment.SpecialFolder.UserProfile);
    private static readonly JsonSerializerOptions WebJson = new(JsonSerializerDefaults.Web);
    private volatile ClaudeScheduleSnapshot _snap = new([], 0, false);
    private string _pushed = "";

    public ClaudeScheduleSnapshot Snapshot() => _snap;

    protected override async Task ExecuteAsync(CancellationToken ct)
    {
        while (!ct.IsCancellationRequested)
        {
            try
            {
                _snap = Read(TaskFolders(), ScheduleFiles(), DateTime.Now);
                Publish(_snap);
            }
            catch (Exception e) { log.LogDebug(e, "Reading Claude scheduled tasks failed"); }
            await Wake.Delay(TimeSpan.FromSeconds(60), ct);
        }
    }

    /// <summary>Puts the tasks in the push store when they differ from what was put there last (not every minute).</summary>
    private void Publish(ClaudeScheduleSnapshot snap)
    {
        if (push is null || (!snap.Found && _pushed.Length == 0 && push.Get(PushKey) is null)) return;
        // the panel's theme and accent go along, so the widget's frame (which cannot see the settings) matches the app
        var display = config?.Get().Display;
        var look = new { theme = display?.Theme ?? "default", accent = display?.Accent ?? "" };
        var value = JsonSerializer.SerializeToElement(new { found = snap.Found, tasks = snap.Tasks, look }, WebJson);
        var text = value.GetRawText();
        if (text == _pushed) return;
        if (push.Set(PushKey, value, null) is { } error) log.LogDebug("Claude tasks not pushed: {Error}", error);
        else _pushed = text;
    }

    /// <summary>The folders that hold a scheduled-tasks/&lt;name&gt;/SKILL.md each.</summary>
    internal static IEnumerable<string> TaskFolders()
    {
        var env = Environment.GetEnvironmentVariable("CLAUDE_CONFIG_DIR");
        if (!string.IsNullOrWhiteSpace(env)) yield return Path.Combine(env, "scheduled-tasks");
        yield return Path.Combine(Home, ".claude", "scheduled-tasks");
        // where Cowork kept them before they moved to ~/.claude
        yield return Path.Combine(Home, "Documents", "Claude", "Scheduled");
    }

    /// <summary>The desktop app's scheduled-tasks.json files (a few levels down its sessions folder).</summary>
    internal static IEnumerable<string> ScheduleFiles()
    {
        string[] roots = OperatingSystem.IsMacOS()
            ? [Path.Combine(Home, "Library", "Application Support", "Claude")]
            : OperatingSystem.IsWindows()
                ? [Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData), "Claude")]
                : [Path.Combine(Home, ".config", "Claude")];
        foreach (var root in roots)
        {
            if (!Directory.Exists(root)) continue;
            IEnumerable<string> files;
            try
            {
                files = Directory.EnumerateFiles(root, "scheduled-tasks.json", new EnumerationOptions
                {
                    RecurseSubdirectories = true, MaxRecursionDepth = 4, IgnoreInaccessible = true,
                    AttributesToSkip = FileAttributes.ReparsePoint,
                }).ToList();
            }
            catch (Exception) { continue; }
            foreach (var f in files) yield return f;
        }
    }

    internal static ClaudeScheduleSnapshot Read(IEnumerable<string> taskFolders, IEnumerable<string> scheduleFiles, DateTime now)
    {
        var byId = new Dictionary<string, (string? Name, string? Desc)>(StringComparer.OrdinalIgnoreCase);
        var found = false;
        foreach (var root in taskFolders)
        {
            if (!Directory.Exists(root)) continue;
            found = true;
            foreach (var dir in SafeDirs(root))
            {
                var id = Path.GetFileName(dir);
                if (byId.ContainsKey(id)) continue;
                var skill = Path.Combine(dir, "SKILL.md");
                if (!File.Exists(skill)) continue;
                var (name, desc) = FrontMatter(SafeRead(skill));
                byId[id] = (string.IsNullOrWhiteSpace(name) ? id : name!, desc);
            }
        }

        // the newest file wins for a task found in more than one
        var sched = new Dictionary<string, (string? Cron, bool Enabled, long? Last)>(StringComparer.OrdinalIgnoreCase);
        foreach (var file in scheduleFiles.OrderBy(f => SafeWriteTime(f)))
        {
            found = true;
            foreach (var (id, cron, enabled, last) in ParseSchedules(SafeRead(file))) sched[id] = (cron, enabled, last);
        }

        var tasks = new List<ClaudeScheduledTask>();
        foreach (var id in byId.Keys.Union(sched.Keys, StringComparer.OrdinalIgnoreCase))
        {
            byId.TryGetValue(id, out var meta);
            var has = sched.TryGetValue(id, out var s);
            var enabled = !has || s.Enabled;
            long? next = enabled && s.Cron is { } c && Cron.TryParse(c, out var cron) ? cron.Next(now) is { } n ? new DateTimeOffset(n).ToUnixTimeMilliseconds() : null : null;
            tasks.Add(new ClaudeScheduledTask(id, meta.Name ?? id, meta.Desc, has ? s.Cron : null, enabled, next, has ? s.Last : null));
        }
        tasks.Sort((a, b) => (a.NextRun ?? long.MaxValue).CompareTo(b.NextRun ?? long.MaxValue) is var r && r != 0 ? r : string.Compare(a.Name, b.Name, StringComparison.OrdinalIgnoreCase));
        return new ClaudeScheduleSnapshot(tasks, DateTimeOffset.UtcNow.ToUnixTimeMilliseconds(), found);
    }

    /// <summary>name and description from a SKILL.md's YAML front matter (simple `key: value` lines only).</summary>
    internal static (string? Name, string? Description) FrontMatter(string? text)
    {
        if (string.IsNullOrEmpty(text)) return (null, null);
        var lines = text.Replace("\r\n", "\n").Split('\n');
        if (lines.Length == 0 || lines[0].Trim() != "---") return (null, null);
        string? name = null, desc = null;
        for (var i = 1; i < lines.Length && lines[i].Trim() != "---"; i++)
        {
            var colon = lines[i].IndexOf(':');
            if (colon <= 0 || char.IsWhiteSpace(lines[i][0])) continue;
            var key = lines[i][..colon].Trim();
            var val = lines[i][(colon + 1)..].Trim();
            if (val.Length >= 2 && (val[0] == '"' || val[0] == '\'') && val[^1] == val[0]) val = val[1..^1];
            if (val.Length == 0) continue;
            if (key == "name") name = val;
            else if (key == "description") desc = val.Length > 200 ? val[..200] + "…" : val;
        }
        return (name, desc);
    }

    /// <summary>Every object in the file that has an id and a cronExpression (or cron / schedule), at any depth.</summary>
    internal static List<(string Id, string? Cron, bool Enabled, long? Last)> ParseSchedules(string? json)
    {
        var list = new List<(string, string?, bool, long?)>();
        if (string.IsNullOrWhiteSpace(json)) return list;
        try
        {
            using var doc = JsonDocument.Parse(json);
            Walk(doc.RootElement, list, 0);
        }
        catch (JsonException) { }
        return list;
    }

    private static void Walk(JsonElement e, List<(string, string?, bool, long?)> list, int depth)
    {
        if (depth > 6) return;
        if (e.ValueKind == JsonValueKind.Array)
        {
            foreach (var x in e.EnumerateArray()) Walk(x, list, depth + 1);
            return;
        }
        if (e.ValueKind != JsonValueKind.Object) return;
        var id = Str(e, "id") ?? Str(e, "taskId") ?? Str(e, "name");
        var cron = Str(e, "cronExpression") ?? Str(e, "cron") ?? Str(e, "schedule");
        if (id is not null && (cron is not null || e.TryGetProperty("enabled", out _)))
        {
            var enabled = !e.TryGetProperty("enabled", out var en) || en.ValueKind != JsonValueKind.False;
            list.Add((id, cron, enabled, Time(e, "lastRunAt") ?? Time(e, "lastRun")));
            return;
        }
        foreach (var p in e.EnumerateObject()) Walk(p.Value, list, depth + 1);
    }

    private static string? Str(JsonElement e, string key) =>
        e.TryGetProperty(key, out var v) && v.ValueKind == JsonValueKind.String && !string.IsNullOrWhiteSpace(v.GetString()) ? v.GetString()!.Trim() : null;

    private static long? Time(JsonElement e, string key)
    {
        if (!e.TryGetProperty(key, out var v)) return null;
        if (v.ValueKind == JsonValueKind.Number && v.TryGetInt64(out var ms)) return ms < 1_000_000_000_000 ? ms * 1000 : ms;
        if (v.ValueKind == JsonValueKind.String && DateTimeOffset.TryParse(v.GetString(), out var d)) return d.ToUnixTimeMilliseconds();
        return null;
    }

    private static IEnumerable<string> SafeDirs(string root)
    {
        try { return Directory.GetDirectories(root); }
        catch (Exception) { return []; }
    }

    private static string? SafeRead(string path)
    {
        try { return new FileInfo(path).Length > 256 * 1024 ? null : File.ReadAllText(path); }
        catch (Exception) { return null; }
    }

    private static DateTime SafeWriteTime(string path)
    {
        try { return File.GetLastWriteTimeUtc(path); }
        catch (Exception) { return DateTime.MinValue; }
    }
}

/// <summary>A five field cron expression (minute hour day-of-month month day-of-week), evaluated in local time.</summary>
internal sealed class Cron
{
    private readonly bool[] _min = new bool[60], _hour = new bool[24], _dom = new bool[32], _mon = new bool[13], _dow = new bool[7], _dow8 = new bool[8];
    private bool _domAny, _dowAny;

    public static bool TryParse(string expr, out Cron cron)
    {
        cron = new Cron();
        var f = expr.Trim().Split(' ', StringSplitOptions.RemoveEmptyEntries);
        if (f.Length != 5) return false;
        cron._domAny = f[2] == "*" || f[2] == "?";
        cron._dowAny = f[4] == "*" || f[4] == "?";
        return Field(f[0], 0, 59, cron._min) && Field(f[1], 0, 23, cron._hour) && Field(f[2], 1, 31, cron._dom)
            && Field(f[3], 1, 12, cron._mon) && Field(f[4], 0, 7, cron._dow8) && cron.FoldSunday();
    }

    // 0 and 7 both mean Sunday
    private bool FoldSunday()
    {
        for (var i = 0; i < 7; i++) _dow[i] = _dow8[i];
        _dow[0] |= _dow8[7];
        return true;
    }

    private static bool Field(string spec, int lo, int hi, bool[] set)
    {
        foreach (var part in spec.Split(','))
        {
            var step = 1;
            var range = part;
            var slash = part.IndexOf('/');
            if (slash >= 0)
            {
                if (!int.TryParse(part[(slash + 1)..], out step) || step <= 0) return false;
                range = part[..slash];
            }
            int a, b;
            if (range is "*" or "?") { a = lo; b = hi; }
            else if (range.IndexOf('-') is var dash and > 0)
            {
                if (!int.TryParse(range[..dash], out a) || !int.TryParse(range[(dash + 1)..], out b)) return false;
            }
            else
            {
                if (!int.TryParse(range, out a)) return false;
                b = slash >= 0 ? hi : a;
            }
            if (a < lo || b > hi || a > b) return false;
            for (var i = a; i <= b; i += step) set[i] = true;
        }
        return true;
    }

    private bool DayMatches(DateTime d)
    {
        bool dom = _dom[d.Day], dow = _dow[(int)d.DayOfWeek];
        // classic cron: when both day fields are restricted, either one matching is enough
        return _domAny || _dowAny ? dom && dow : dom || dow;
    }

    /// <summary>The first matching minute after <paramref name="after"/>, within a year; null if none.</summary>
    public DateTime? Next(DateTime after)
    {
        var t = new DateTime(after.Year, after.Month, after.Day, after.Hour, after.Minute, 0, after.Kind).AddMinutes(1);
        var end = after.AddYears(1);
        while (t < end)
        {
            if (!_mon[t.Month]) { t = new DateTime(t.Year, t.Month, 1, 0, 0, 0, t.Kind).AddMonths(1); continue; }
            if (!DayMatches(t)) { t = t.Date.AddDays(1); continue; }
            if (!_hour[t.Hour]) { t = t.Date.AddHours(t.Hour + 1); continue; }
            if (!_min[t.Minute]) { t = t.AddMinutes(1); continue; }
            return t;
        }
        return null;
    }
}
