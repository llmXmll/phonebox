  // Shared helpers of the Claude dock pages (build.py puts this in front of each page).
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var hm = function (ms) { return new Date(ms).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); };
  var sameDay = function (ms) { return !!ms && new Date(ms).toDateString() === new Date().toDateString(); };
  var ago = function (ms) {
    var m = Math.max(0, Math.round((Date.now() - ms) / 60000));
    return m < 1 ? 'now' : m < 60 ? m + 'm' : m < 24 * 60 ? Math.floor(m / 60) + 'h' : Math.floor(m / 1440) + 'd';
  };
  // the panel's theme and accent, as the agent passes them along (AMOLED black with the accent, or the default dark)
  var lookKey = null;
  function applyLook(look) {
    var k = JSON.stringify(look || {});
    if (k === lookKey) return;
    lookKey = k;
    var ac = look && /^#[0-9a-f]{6}$/i.test(look.accent) ? look.accent : '#e5243b', mix = function (p, base) { return 'color-mix(in srgb, ' + ac + ' ' + p + '%, ' + base + ')'; };
    // Noir: everything black, groups get a glowing red rim (base.css, [data-look="noir"])
    var noir = look && look.theme === 'noir';
    document.documentElement.dataset.look = noir ? 'noir' : '';
    var vars = noir
      ? { bg: 'transparent', card: 'rgba(0, 0, 0, .55)', raise: mix(16, '#000'), line: 'rgba(255, 255, 255, .08)', ink: '#f4f1ee', sub: '#8f8a86', acc: ac }
      : !look || look.theme === 'amoled'
      ? { bg: '#000', card: mix(6, '#000'), raise: mix(11, '#000'), line: 'rgba(255, 255, 255, .08)', ink: '#f4f1ee', sub: '#8f8a86', acc: ac }
      : { bg: '#11161e', card: '#171e28', raise: '#1e2733', line: 'rgba(255, 255, 255, .07)', ink: '#eef2f6', sub: '#8a96a8', acc: ac };
    for (var v in vars) document.documentElement.style.setProperty('--' + v, vars[v]);
  }
