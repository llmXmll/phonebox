using PhoneBox.Agent;
using Xunit;

/// <summary>The Claude desktop app's scheduled tasks, read from folders and files of the test's own.</summary>
public sealed class ClaudeSchedulesTests : IDisposable
{
    private readonly string _dir = Directory.CreateTempSubdirectory("phonebox-claude-tasks-").FullName;

    public void Dispose()
    {
        try { Directory.Delete(_dir, recursive: true); } catch (IOException) { }
    }

    private string Tasks => Path.Combine(_dir, "scheduled-tasks");

    private void Skill(string id, string text)
    {
        Directory.CreateDirectory(Path.Combine(Tasks, id));
        File.WriteAllText(Path.Combine(Tasks, id, "SKILL.md"), text);
    }

    private string Json(string name, string json)
    {
        var path = Path.Combine(_dir, name);
        File.WriteAllText(path, json);
        return path;
    }

    [Fact]
    public void Joins_the_skill_with_its_schedule_and_works_out_the_next_run()
    {
        Skill("morning-brief", "---\nname: Morning brief\ndescription: \"Inbox and calendar\"\n---\nDo the thing");
        var file = Json("a.json", """{ "id": "morning-brief", "cronExpression": "0 9 * * 1-5", "enabled": true, "lastRunAt": "2026-12-01T08:00:00Z" }""");

        var now = new DateTime(2026, 12, 4, 10, 0, 0, DateTimeKind.Local); // a Friday
        var snap = ClaudeSchedules.Read([Tasks], [file], now);

        var t = Assert.Single(snap.Tasks);
        Assert.True(snap.Found);
        Assert.Equal("Morning brief", t.Name);
        Assert.Equal("Inbox and calendar", t.Description);
        Assert.Equal("0 9 * * 1-5", t.Cron);
        Assert.NotNull(t.LastRun);
        // next weekday at 9: Monday
        Assert.Equal(new DateTimeOffset(new DateTime(2026, 12, 7, 9, 0, 0, DateTimeKind.Local)).ToUnixTimeMilliseconds(), t.NextRun);
    }

    [Fact]
    public void Paused_and_manual_tasks_have_no_next_run_and_sort_last()
    {
        Skill("paused", "---\nname: Paused one\n---\n");
        Skill("manual", "no front matter");
        Skill("hourly", "---\nname: Hourly\n---\n");
        var file = Json("b.json", """
            { "tasks": [
              { "id": "paused", "cronExpression": "0 * * * *", "enabled": false },
              { "id": "hourly", "cronExpression": "0 * * * *", "enabled": true }
            ] }
            """);

        var snap = ClaudeSchedules.Read([Tasks], [file], new DateTime(2026, 12, 1, 10, 30, 0));

        Assert.Equal(["Hourly", "manual", "Paused one"], snap.Tasks.Select(t => t.Name));
        Assert.NotNull(snap.Tasks[0].NextRun);
        Assert.Null(snap.Tasks[1].NextRun);
        Assert.False(snap.Tasks[2].Enabled);
        Assert.Null(snap.Tasks[2].NextRun);
    }

    [Fact]
    public void Nothing_on_disk_is_not_found()
    {
        var snap = ClaudeSchedules.Read([Path.Combine(_dir, "missing")], [], DateTime.Now);
        Assert.False(snap.Found);
        Assert.Empty(snap.Tasks);
    }

    [Fact]
    public void Broken_json_is_ignored()
    {
        Skill("x", "---\nname: X\n---\n");
        var snap = ClaudeSchedules.Read([Tasks], [Json("c.json", "{ not json")], DateTime.Now);
        Assert.Equal("X", Assert.Single(snap.Tasks).Name);
    }

    [Theory]
    [InlineData("*/30 9-20 * * 1-5", "2026-12-01 20:45", "2026-12-02 09:00")] // Tue evening -> Wed 9:00
    [InlineData("*/30 9-20 * * 1-5", "2026-12-01 10:05", "2026-12-01 10:30")]
    [InlineData("0 8 * * 0", "2026-12-01 10:00", "2026-12-06 08:00")] // Sunday as 0
    [InlineData("0 8 * * 7", "2026-12-01 10:00", "2026-12-06 08:00")] // Sunday as 7
    [InlineData("15 14 1 * *", "2026-12-01 14:15", "2027-01-01 14:15")]
    public void Cron_next_run(string expr, string from, string expected)
    {
        Assert.True(Cron.TryParse(expr, out var cron));
        Assert.Equal(DateTime.Parse(expected), cron.Next(DateTime.Parse(from)));
    }

    [Theory]
    [InlineData("")]
    [InlineData("* * * *")]
    [InlineData("61 * * * *")]
    [InlineData("a b c d e")]
    public void Cron_rejects_bad_expressions(string expr) => Assert.False(Cron.TryParse(expr, out _));
}
