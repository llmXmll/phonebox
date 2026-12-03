using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Logging.Abstractions;
using PhoneBox.Agent;
using Xunit;

/// <summary>The Claude dock's cloud side: scheduled tasks, chats and the live chat, from answers and files of the test's own.</summary>
public sealed class ClaudeCloudTests : IDisposable
{
    private readonly string _dir = Directory.CreateTempSubdirectory("phonebox-claude-cloud-").FullName;

    public void Dispose()
    {
        try { Directory.Delete(_dir, recursive: true); } catch (IOException) { }
    }

    private ClaudeCloud NewCloud() => new(NullLogger<ClaudeCloud>.Instance, new ConfigStore(Path.Combine(_dir, "config.json")));

    [Fact]
    public void Reads_the_scheduled_tasks_with_their_next_run_and_last_result()
    {
        var tasks = ClaudeCloud.ParseTriggers("""
            {"data":[
              {"id":"trig_b","name":"Daher tips sync","cron_expression":"CRON_TZ=Asia/Kolkata 47 22 * * *","enabled":true,
               "next_run_at":"2026-12-03T17:17:00Z","last_run":{"status":"ROUTINE_RUN_STATUS_SUCCEEDED","fired_at":"2026-12-02T17:17:40Z"}},
              {"id":"trig_a","name":"Jay daily to-do email","cron_expression":"30 17 * * 1-6","enabled":true,"next_run_at":"2026-12-03T12:08:49Z"},
              {"id":"trig_c","name":"Old check","cron_expression":"0 9 * * *","enabled":false,"next_run_at":"2026-12-04T03:30:00Z"},
              {"id":"trig_d","name":"Ended one","enabled":true,"ended_reason":"run_once_fired","next_run_at":"2026-12-04T03:30:00Z"}
            ],"has_more":false}
            """);
        // by next run; those without one by name
        Assert.Equal(["trig_a", "trig_b", "trig_d", "trig_c"], tasks.Select(t => t.Id));
        var tips = tasks[1];
        Assert.Equal("47 22 * * *", tips.Cron);
        Assert.Equal(DateTimeOffset.Parse("2026-12-03T17:17:00Z").ToUnixTimeMilliseconds(), tips.NextRun);
        Assert.Equal("ok", tips.LastStatus);
        Assert.Equal("cloud", tips.Kind);
        var off = tasks.Single(t => t.Id == "trig_c");
        Assert.False(off.Enabled);
        Assert.Null(off.NextRun);
        Assert.False(tasks.Single(t => t.Id == "trig_d").Enabled); // ended for good
    }

    [Fact]
    public void A_broken_or_empty_answer_reads_as_no_tasks()
    {
        Assert.Empty(ClaudeCloud.ParseTriggers(null));
        Assert.Empty(ClaudeCloud.ParseTriggers("not json"));
        Assert.Empty(ClaudeCloud.ParseTriggers("""{"data":[{"name":"no id"}]}"""));
    }

    [Fact]
    public void Reads_the_cloud_chats_newest_first_and_marks_the_working_one_live()
    {
        var now = DateTimeOffset.Parse("2026-12-03T08:30:00Z").ToUnixTimeMilliseconds();
        var sessions = ClaudeCloud.ParseSessions("""
            {"data":[
              {"id":"cse_01AAAAAAAAAAAA","title":"⚡ Jay own task reminders","status":"active","worker_status":"idle","last_event_at":"2026-12-03T06:00:00Z"},
              {"id":"cse_01BBBBBBBBBBBB","title":"Build the deck","status":"active","worker_status":"running","last_event_at":"2026-12-03T08:29:50Z"},
              {"id":"../../etc","title":"not an id","last_event_at":"2026-12-03T08:29:50Z"}
            ],"next_cursor":"x"}
            """, now);
        Assert.Equal(2, sessions.Count);
        Assert.Equal("cse_01BBBBBBBBBBBB", sessions[0].Id);
        Assert.Equal("running", sessions[0].Status);
        Assert.True(sessions[0].Live);
        Assert.False(sessions[1].Live);
        Assert.Equal("Cloud", sessions[1].Where);
    }

    [Fact]
    public void The_live_chat_shows_text_and_tool_names_but_never_tool_input_or_reminders()
    {
        var lines = ClaudeCloud.ParseEvents("""
            {"data":[
              {"type":"system","subtype":"init"},
              {"type":"user","message":{"role":"user","content":"Fix the calendar dots <system-reminder>secret</system-reminder>"}},
              {"type":"assistant","message":{"content":[{"type":"thinking","thinking":"hidden"},{"type":"text","text":"On it."},
                {"type":"tool_use","name":"Edit","input":{"file_path":"/x/secret.cs"}}]}},
              {"type":"user","message":{"content":[{"type":"tool_result","content":"file contents"}]}},
              {"type":"assistant","message":{"content":[{"type":"tool_use","name":"mcp__github__create_pull_request","input":{}}]}}
            ]}
            """);
        Assert.Equal(["user:Fix the calendar dots", "assistant:On it.", "tool:Edit", "tool:github: create pull request"],
            lines.Select(l => l.Role + ":" + l.Text));
    }

    [Theory]
    [InlineData("local_d96f81c9-1234-4abc-9def-0123456789ab", "claude://claude.ai/epitaxy/local_d96f81c9-1234-4abc-9def-0123456789ab")]
    [InlineData("cse_01BFkzyWvZ1zgiw9mBsskMPj", "https://claude.ai/code/session_01BFkzyWvZ1zgiw9mBsskMPj")]
    [InlineData("session_01BFkzyWvZ1zgiw9mBsskMPj", "https://claude.ai/code/session_01BFkzyWvZ1zgiw9mBsskMPj")]
    [InlineData("https://evil.example", null)]
    [InlineData("local_../../x", null)]
    [InlineData("-a Terminal", null)]
    public void Only_a_chat_id_becomes_a_link(string id, string? link) => Assert.Equal(link, ClaudeCloud.DeepLink(id));

    [Fact]
    public void Reads_the_desktop_apps_code_tab_chats_and_finds_their_transcripts()
    {
        var store = Directory.CreateDirectory(Path.Combine(_dir, "claude-code-sessions", "acct", "org")).FullName;
        var claude = Path.Combine(_dir, ".claude");
        var project = Directory.CreateDirectory(Path.Combine(claude, "projects", "-Users-me-phonebox")).FullName;
        var now = DateTimeOffset.Parse("2026-12-03T08:30:00Z").ToUnixTimeMilliseconds();
        File.WriteAllText(Path.Combine(store, "local_aaaaaaaa-0000-0000-0000-000000000001.json"), $$"""
            {"sessionId":"local_aaaaaaaa-0000-0000-0000-000000000001","title":"Build the deck","cwd":"/Users/me/phonebox",
             "cliSessionId":"11111111-1111-1111-1111-111111111111","lastActivityAt":{{now - 20_000}},
             "postTurnSummary":{"status_category":"working","status_detail":"Editing the calendar","needs_action":false} }
            """);
        File.WriteAllText(Path.Combine(store, "local_aaaaaaaa-0000-0000-0000-000000000002.json"), $$"""
            {"sessionId":"local_aaaaaaaa-0000-0000-0000-000000000002","title":"Old chat","cwd":"/Users/me/daher",
             "lastActivityAt":{{now - 3_600_000}},"interruptedAwaitingPerson":{"kind":"permission"} }
            """);
        File.WriteAllText(Path.Combine(store, "local_aaaaaaaa-0000-0000-0000-000000000003.json"), $$"""
            {"sessionId":"local_aaaaaaaa-0000-0000-0000-000000000003","title":"Archived","isArchived":true,"lastActivityAt":{{now}}}
            """);
        var transcript = Path.Combine(project, "11111111-1111-1111-1111-111111111111.jsonl");
        File.WriteAllText(transcript, "");
        File.SetLastWriteTimeUtc(transcript, DateTimeOffset.FromUnixTimeMilliseconds(now - 60_000).UtcDateTime);

        var cloud = NewCloud();
        var hidden = cloud.LocalSessions([Path.Combine(_dir, "claude-code-sessions")], now, share: false, claudeDir: claude);
        Assert.Equal(["Build the deck", "Old chat"], hidden.Select(s => s.Title));
        Assert.Equal("running", hidden[0].Status);
        Assert.True(hidden[0].Live);
        Assert.Equal("phonebox", hidden[0].Where);
        Assert.Null(hidden[0].Summary); // the app's summary of the turn only with the conversation shared
        Assert.Equal("waiting", hidden[1].Status);

        var shared = cloud.LocalSessions([Path.Combine(_dir, "claude-code-sessions")], now, share: true, claudeDir: claude);
        Assert.Equal("Editing the calendar", shared[0].Summary);
    }

    [Fact]
    public void Cloud_and_desktop_chats_merge_with_the_live_one_first()
    {
        var a = new CloudSession("cse_01AAAAAAAAAAAA", "Cloud", "idle", 200, "Cloud", null, false);
        var b = new CloudSession("local_aaaaaaaa-0000", "Desk", "running", 100, "phonebox", null, true);
        Assert.Equal(["local_aaaaaaaa-0000", "cse_01AAAAAAAAAAAA"], ClaudeCloud.Merge([a], [b]).Select(s => s.Id));
    }

    [Fact]
    public void The_phone_may_read_the_dock_and_open_a_chat_over_wifi()
    {
        Assert.True(Lan.AllowedOverLan(new PathString("/api/claude/cloud")));
        Assert.True(Lan.AllowedOverLan(new PathString("/api/claude/open")));
    }

    [Fact]
    public async Task With_the_cloud_switch_off_nothing_is_asked_of_claude_ai()
    {
        var path = Path.Combine(_dir, "config.json");
        File.WriteAllText(path, """{"claude":{"cloudDock":false}}""");
        var asked = false;
        var cloud = new ClaudeCloud(NullLogger<ClaudeCloud>.Instance, new ConfigStore(path))
        {
            ReadSignIn = () => { asked = true; return ("token", "org", null); },
        };
        var snap = await cloud.TickAsync(DateTimeOffset.UtcNow.ToUnixTimeMilliseconds(), CancellationToken.None);
        Assert.False(asked);
        Assert.Equal("cloud-off", snap.Status);
        Assert.Empty(snap.Tasks);
    }

    [Fact]
    public void A_bell_task_gets_a_heads_up_five_minutes_before_it_runs()
    {
        var now = 1_000_000_000_000L;
        var bell = new CloudTask("trig_01XBXkgoRL9X8yzm", "Jay chat reader 🔔", "30 18 * * *", true, now + 4 * 60_000, null, null);
        var plain = new CloudTask("trig_01AAAAAAAAAAAA", "Daher tips sync", "47 22 * * *", true, now + 60_000, null, null);
        var pop = ClaudeCloud.PopupFor([plain, bell], now);
        Assert.NotNull(pop);
        Assert.Equal("Jay chat reader", pop!.Name);
        Assert.Equal("Not today", pop.Skip);
        Assert.Contains("4 min", pop.Text);
        Assert.Null(ClaudeCloud.PopupFor([bell with { NextRun = now + 20 * 60_000 }], now)); // too early
        Assert.Null(ClaudeCloud.PopupFor([bell with { Skipped = true, Enabled = false }], now));
    }

    private sealed class FakeApi : HttpMessageHandler
    {
        public readonly List<string> Calls = [];
        protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken ct)
        {
            var body = request.Content is null ? "" : request.Content.ReadAsStringAsync(ct).Result;
            Calls.Add(request.Method + " " + request.RequestUri!.PathAndQuery + " " + body);
            var json = request.RequestUri.AbsolutePath == "/v1/code/triggers"
                ? """{"data":[{"id":"trig_01XBXkgoRL9X8yzm","name":"Jay chat reader","cron_expression":"30 18 * * *","enabled":true,"next_run_at":"2099-01-01T13:00:00Z"}]}"""
                : request.RequestUri.AbsolutePath.StartsWith("/v1/code/sessions") ? """{"data":[]}""" : "{}";
            return Task.FromResult(new HttpResponseMessage(System.Net.HttpStatusCode.OK) { Content = new StringContent(json) });
        }
    }

    [Fact]
    public async Task Run_now_and_not_today_reach_claude_ai_and_not_today_ends_at_midnight()
    {
        var api = new FakeApi();
        var skips = Path.Combine(_dir, "claude-skips.json");
        var cloud = new ClaudeCloud(NullLogger<ClaudeCloud>.Instance, new ConfigStore(Path.Combine(_dir, "config.json")))
        {
            HttpHandler = api, ReadSignIn = () => ("token", "org", null), SkipsPath = skips,
        };
        var now = DateTimeOffset.UtcNow.ToUnixTimeMilliseconds();
        await cloud.TickAsync(now, CancellationToken.None);

        Assert.Equal("not a scheduled task", await cloud.ActAsync("trig_01SOMEONEELSE00", "run", CancellationToken.None));
        Assert.Equal("unknown action", await cloud.ActAsync("trig_01XBXkgoRL9X8yzm", "delete", CancellationToken.None));

        Assert.Null(await cloud.ActAsync("trig_01XBXkgoRL9X8yzm", "run", CancellationToken.None));
        Assert.Contains(api.Calls, c => c.StartsWith("POST /v1/code/triggers/trig_01XBXkgoRL9X8yzm/run"));

        Assert.Null(await cloud.ActAsync("trig_01XBXkgoRL9X8yzm", "skip", CancellationToken.None, now));
        Assert.Contains(api.Calls, c => c == """POST /v1/code/triggers/trig_01XBXkgoRL9X8yzm {"enabled":false}""");
        Assert.True(File.Exists(skips));
        var snap = await cloud.TickAsync(now, CancellationToken.None);
        Assert.True(snap.Tasks.Single().Skipped);

        // after midnight the agent turns it back on and forgets it
        api.Calls.Clear();
        await cloud.TickAsync(ClaudeCloud.NextMidnight(now) + 1000, CancellationToken.None);
        Assert.Contains(api.Calls, c => c == """POST /v1/code/triggers/trig_01XBXkgoRL9X8yzm {"enabled":true}""");
        Assert.False(File.Exists(skips));
    }

    private sealed class InboxApi : HttpMessageHandler
    {
        public readonly List<string> Calls = [];
        protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken ct)
        {
            var body = request.Content is null ? "" : request.Content.ReadAsStringAsync(ct).Result;
            Calls.Add(request.Method + " " + request.RequestUri!.PathAndQuery + " " + body);
            var json = request.RequestUri.AbsolutePath == "/v1/code/triggers"
                ? """{"data":[{"id":"trig_01SENDSENDSEND0","name":"Phonebox inbox send","enabled":true}]}"""
                : request.RequestUri.AbsolutePath.StartsWith("/v1/code/sessions") ? """{"data":[]}""" : "{}";
            return Task.FromResult(new HttpResponseMessage(System.Net.HttpStatusCode.OK) { Content = new StringContent(json) });
        }
    }

    [Fact]
    public async Task Inbox_send_starts_the_send_task_only_for_a_drafted_mail_on_the_page_and_once()
    {
        var api = new InboxApi();
        using var push = new PushStore(NullLogger<PushStore>.Instance, Path.Combine(_dir, "push.json"));
        push.Set(ClaudeCloud.InboxKey, System.Text.Json.JsonDocument.Parse(
            """{"items":[{"id":"19abc0001122","from":"Mara","draftId":"r-12345678"},{"id":"19abc0009999","from":"Jay"}]}""").RootElement.Clone(), null);
        var cloud = new ClaudeCloud(NullLogger<ClaudeCloud>.Instance, new ConfigStore(Path.Combine(_dir, "config.json")), push)
        {
            HttpHandler = api, ReadSignIn = () => ("token", "org", null), SkipsPath = Path.Combine(_dir, "claude-skips.json"),
        };
        var now = DateTimeOffset.UtcNow.ToUnixTimeMilliseconds();
        await cloud.TickAsync(now, CancellationToken.None);

        Assert.Equal("not a mail", await cloud.SendInboxAsync("../etc", CancellationToken.None));
        Assert.Equal("no draft for this mail", await cloud.SendInboxAsync("19abc0009999", CancellationToken.None));
        Assert.Equal("no draft for this mail", await cloud.SendInboxAsync("19abcSOMEONE", CancellationToken.None));
        Assert.Null(await cloud.SendInboxAsync("19abc0001122", CancellationToken.None, now));
        Assert.Contains(api.Calls, c => c == """POST /v1/code/triggers/trig_01SENDSENDSEND0/run {"text":"SEND thread=19abc0001122 draft=r-12345678"}""");
        Assert.Equal("already sent", await cloud.SendInboxAsync("19abc0001122", CancellationToken.None, now + 60_000));
        Assert.True(push.Get(ClaudeCloud.InboxSentKey)!.Data.TryGetProperty("19abc0001122", out _));
    }
}
