const base = require('/home/user/phonebox/tools/ui-tests/playwright.config.js');
module.exports = { ...base, use: { ...base.use, launchOptions: { executablePath: '/opt/pw-browsers/chromium' } } };
