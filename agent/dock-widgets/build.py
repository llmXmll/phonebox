"""Puts the Claude dock's widget pages into templates.json (the "claude" template). Run after editing a page:
    python3 agent/dock-widgets/build.py
templates.json keeps one template per line, so only that line changes."""
import json, os
here = os.path.dirname(os.path.abspath(__file__))
path = os.path.join(here, '..', 'PhoneBox.Agent', 'templates.json')
page = lambda name: open(os.path.join(here, name), encoding='utf-8').read()
template = {
    "id": "claude", "title": "Claude dock", "icon": "✳️",
    # the catalog text is translated in every panel language (i18n.js), so it stays as it is
    "desc": "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.",
    "widgets": [
        {"type": "html", "x": 0, "y": 0, "w": 5, "h": 6, "options": {"html": page('claude-today.html')}},
        {"type": "html", "x": 5, "y": 0, "w": 4, "h": 6, "options": {"html": page('claude-chats.html')}},
        {"type": "quotaring", "x": 9, "y": 0, "w": 3, "h": 3, "options": {"provider": "claude", "limit": "0"}},
        {"type": "pomodoro", "x": 9, "y": 3, "w": 3, "h": 3},
    ],
}
lines = open(path, encoding='utf-8').read().split('\n')
i = next(n for n, l in enumerate(lines) if l.lstrip().startswith('{"id": "claude"'))
lines[i] = '  ' + json.dumps(template) + (',' if lines[i].rstrip().endswith(',') else '')
open(path, 'w', encoding='utf-8').write('\n'.join(lines))
json.load(open(path, encoding='utf-8'))
print('templates.json: claude template updated')
