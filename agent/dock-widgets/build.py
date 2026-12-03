"""Puts the Claude dock's widget pages into templates.json: "claude" (everything on one page) and the pages that give
each part room of its own ("claude-day", "claude-live", "claude-team", "claude-me"). Run after editing a page:
    python3 agent/dock-widgets/build.py
templates.json keeps one template per line, so only those lines change. base.css and base.js go in front of each page.
Template titles and descriptions are translated in locale-zz-claude.js."""
import json, os
here = os.path.dirname(os.path.abspath(__file__))
path = os.path.join(here, '..', 'PhoneBox.Agent', 'templates.json')
read = lambda name: open(os.path.join(here, name), encoding='utf-8').read()
page = lambda name: '<style>\n' + read('base.css') + '</style>\n<script>\n' + read('base.js') + '</script>\n' + read(name)
html = lambda name, x, y, w, h: {"type": "html", "x": x, "y": y, "w": w, "h": h, "options": {"html": page(name)}}
ring = lambda x, y, w, h: {"type": "quotaring", "x": x, "y": y, "w": w, "h": h, "options": {"provider": "claude", "limit": "0"}}
HOME = {"id": "home-deck", "title": "Home deck", "icon": "🏠",
        "desc": "Your day at a glance: the time, the weather, what is next, your inbox, the team and Claude, with the song playing.",
        "widgets": [html('home-hero.html', 0, 0, 8, 6), {"type": "media", "x": 8, "y": 0, "w": 4, "h": 3, "options": {}}, ring(8, 3, 4, 3)]}
templates = [
    HOME,
    {"id": "claude", "title": "Claude dock", "icon": "✳️",
     "desc": "Everything Claude on one page: your day, live chats, the team board and the usage limit.",
     "widgets": [html('my-day.html', 0, 0, 5, 6), html('claude-chats.html', 5, 0, 4, 6), html('team-board.html', 9, 0, 3, 3), ring(9, 3, 3, 3)]},
    {"id": "claude-day", "title": "My day", "icon": "🗓️",
     "desc": "Today in one flow: calendar events, Claude's scheduled tasks, the song playing, the month and the weather.",
     "widgets": [html('my-day.html', 0, 0, 6, 6), {"type": "media", "x": 6, "y": 0, "w": 6, "h": 3, "options": {}},
                 {"type": "calendar", "x": 6, "y": 3, "w": 3, "h": 3}, {"type": "forecast", "x": 9, "y": 3, "w": 3, "h": 3, "options": {"mode": "daily"}}]},
    {"id": "claude-live", "title": "Claude live", "icon": "💬",
     "desc": "What Claude is doing right now, your latest chats, the usage limit and a focus timer.",
     "widgets": [html('claude-chats.html', 0, 0, 8, 6), ring(8, 0, 4, 3), {"type": "pomodoro", "x": 8, "y": 3, "w": 4, "h": 3}]},
    {"id": "claude-team", "title": "Team board", "icon": "📋",
     "desc": "The team task board: your queue, everyone's progress today and what was asked three times.",
     "widgets": [html('team-board.html', 0, 0, 12, 6)]},
    {"id": "claude-me", "title": "My tasks", "icon": "✅",
     "desc": "Your own tasks from the team board: what is late, what is due today and what is left to sort.",
     "widgets": [html('my-tasks.html', 0, 0, 12, 6)]},
    {"id": "inbox", "title": "Inbox", "icon": "📬",
     "desc": "The evening inbox triage: read each mail and the reply Claude drafted, and send it with two taps.",
     "widgets": [html('inbox.html', 0, 0, 12, 6)]},
]
lines = open(path, encoding='utf-8').read().split('\n')

ids = {t['id'] for t in templates}
keep = [l for l in lines if not any(l.lstrip().startswith('{"id": "%s"' % i) for i in ids)]
at = next(n for n, l in enumerate(lines) if l.lstrip().startswith('{"id": "claude"'))
at = sum(1 for l in lines[:at] if l in keep)
new = ['  ' + json.dumps(t) + ',' for t in templates]
keep[at:at] = new
# the last template line has no comma
body = '\n'.join(keep)
open(path, 'w', encoding='utf-8').write(body)
json.load(open(path, encoding='utf-8'))
print('templates.json: claude templates updated')
