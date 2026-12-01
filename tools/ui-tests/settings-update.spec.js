const { test, expect } = require('@playwright/test');

// A waiting update shows in the settings page's header, seen from every section: the Updates card is far down
// General, so an update used to go unnoticed. The button runs the same update as the card's "Update now".
async function open(page, status, installed = true) {
  await page.goto('/settings/#shortcuts');
  await expect(page.locator('#save')).toBeVisible();
  await page.evaluate(([st, installed]) => {
    const original = window.fetch;
    window.applied = 0;
    window.updateStatus = st;
    window.fetch = (url, options) => {
      const path = String(url);
      if (path === '/api/update') return Promise.resolve(Response.json({ status: window.updateStatus, auto: true, installed }));
      if (path === '/api/update/apply') { window.applied++; return Promise.resolve(Response.json({ ok: true })); }
      return original(url, options);
    };
    return loadInfo();
  }, [status, installed]);
  return page.locator('#updTop');
}
const status = (over) => ({ agentVersion: '0.9.22', appVersion: '0.9.22', latest: '0.9.23', agentUpdate: false, appUpdate: false,
  lastCheck: Date.now(), state: 'idle', error: null, ...over });

test('no update, no button in the header', async ({ page }) => {
  const top = await open(page, status({ latest: '0.9.22' }));
  await expect(top).toBeHidden();
});

test('an update shows in the header on every section, and the button installs it', async ({ page }) => {
  const top = await open(page, status({ agentUpdate: true, appUpdate: true }));
  await expect(top).toBeVisible();
  await expect(top).toHaveText('Update to 0.9.23');
  await expect(top).toHaveAttribute('title', /0\.9\.22 → 0\.9\.23/);
  await page.goto('/settings/#webhooks'); // same document: the header stays
  await expect(top).toBeVisible();
  await top.click();
  await expect.poll(() => page.evaluate(() => window.applied)).toBe(1);
});

test('the header button waits for unsaved changes, since the agent restarts', async ({ page }) => {
  const top = await open(page, status({ agentUpdate: true }));
  await page.goto('/settings/#general');
  const theme = page.locator('[data-bind="display.theme"]');
  await theme.selectOption((await theme.inputValue()) === 'graphite' ? 'warm' : 'graphite');
  await expect(page.locator('#save')).toBeEnabled();
  await top.click();
  await expect(page.locator('#toast')).toContainText('Save your changes first');
  expect(await page.evaluate(() => window.applied)).toBe(0);
});

test('while the update runs the button says so and cannot be pressed again', async ({ page }) => {
  const top = await open(page, status({ agentUpdate: true, state: 'updating agent' }));
  await expect(top).toHaveText('Updating…');
  await expect(top).toBeDisabled();
});

test('a copy outside the installed folder gets no update button for itself, only for the phone app', async ({ page }) => {
  // it never updates itself (#497): a button would do nothing; the Updates card says why instead
  const top = await open(page, status({ agentUpdate: true }), false);
  await expect(top).toBeHidden();
  await expect(page.locator('#updApply')).toBeHidden();
  await expect(page.locator('#updInfo')).toContainText('not the installed copy');
  await page.evaluate(() => { window.updateStatus = { ...window.updateStatus, appUpdate: true }; return loadInfo(); });
  await expect(top).toBeVisible();
  await expect(top).not.toHaveAttribute('title', /Agent:/);
});

test('an update that could not install says why, on whichever section the button was pressed', async ({ page }) => {
  const top = await open(page, status({ appUpdate: true }));
  await page.evaluate(() => { window.updateStatus.error = 'The phone app was not updated.'; });
  await top.click();
  await expect(page.locator('#toast')).toContainText('The phone app was not updated.', { timeout: 10_000 });
});

test('a retry that is still running does not show the earlier failure', async ({ page }) => {
  // apply answers before the install is done, and the agent keeps the old error until the retry succeeds
  const top = await open(page, status({ appUpdate: true, error: 'The earlier failure.' }));
  await page.evaluate(() => {
    const original = window.fetch;
    window.polls = 0;
    window.toasts = [];
    new MutationObserver(() => window.toasts.push(document.getElementById('toast').textContent))
      .observe(document.getElementById('toast'), { childList: true, characterData: true, subtree: true });
    window.fetch = (url, options) => {
      if (String(url) === '/api/update') {
        const done = ++window.polls > 5;
        window.updateStatus = { ...window.updateStatus, state: done ? 'idle' : 'installing the phone app', error: done ? null : 'The earlier failure.' };
      }
      return original(url, options);
    };
  });
  await top.click();
  // the first answer after the run is over, and the page's refresh behind it
  await expect.poll(() => page.evaluate(() => window.polls), { timeout: 20_000 }).toBeGreaterThan(6);
  expect(await page.evaluate(() => window.toasts)).not.toContain('The earlier failure.');
  await expect(top).toBeEnabled();
});

test('a run longer than a minute still ends with its error', async ({ page }) => {
  // the APK download alone may take up to five minutes; a fixed number of polls would give up before it is done
  await page.clock.install();
  const top = await open(page, status({ appUpdate: true }));
  await page.evaluate(() => {
    const original = window.fetch;
    window.polls = 0;
    window.fetch = (url, options) => {
      if (String(url) === '/api/update') {
        const done = ++window.polls > 90;
        window.updateStatus = { ...window.updateStatus, state: done ? 'idle' : 'updating phone app', error: done ? 'The late failure.' : null };
      }
      return original(url, options);
    };
  });
  await top.click();
  await page.clock.runFor(100_000);
  await expect(page.locator('#toast')).toContainText('The late failure.');
});

// Updates › security review: with it on, the header button shows Claude's review and the new features first, and the
// update installs from the popup's own button. A risk needs a second click; a review that could not run says so.
const review = (over) => ({ from: '0.9.22', to: '0.9.23', state: 'done', verdict: 'ok', summary: 'Only UI changes.',
  findings: [], features: ['A humidity option'], flags: [], error: null, via: 'Claude Code', at: Date.now(), ...over });
async function openReviewed(page, st) {
  await page.goto('/settings/#shortcuts');
  await expect(page.locator('#save')).toBeVisible();
  await page.evaluate((st) => {
    const original = window.fetch;
    window.applied = 0;
    window.fetch = (url, options) => {
      const path = String(url);
      if (path === '/api/update') return Promise.resolve(Response.json({ status: st, auto: true, installed: true, securityReview: true }));
      if (path === '/api/update/apply') { window.applied++; return Promise.resolve(Response.json({ ok: true })); }
      return original(url, options);
    };
    return loadInfo();
  }, st);
}

test('a reviewed update pops up with the check and the new features, and installs from its button', async ({ page }) => {
  await openReviewed(page, status({ agentUpdate: true, review: review() }));
  const popup = page.locator('#updPopup');
  await expect(popup).toBeVisible(); // shows by itself the first time
  await expect(popup).toContainText('Update available: 0.9.22 → 0.9.23');
  await expect(popup).toContainText('no problems found');
  await expect(popup).toContainText('A humidity option');
  await popup.getByRole('button', { name: 'Later' }).click();
  await expect(popup).toBeHidden();
  expect(await page.evaluate(() => window.applied)).toBe(0);
  await page.locator('#updTop').click();
  await expect(popup).toBeVisible();
  await page.locator('#updPopupInstall').click();
  await expect.poll(() => page.evaluate(() => window.applied)).toBe(1);
});

test('a risk found by the review needs a second click to install', async ({ page }) => {
  await openReviewed(page, status({ agentUpdate: true, latest: '0.9.24', review: review({ to: '0.9.24', verdict: 'risk',
    findings: [{ severity: 'high', title: 'Sends the token to a new host', detail: 'evil.example.com', file: 'a.cs' }] }) }));
  const popup = page.locator('#updPopup');
  await expect(popup).toContainText('risk found');
  await expect(popup).toContainText('Sends the token to a new host');
  const install = page.locator('#updPopupInstall');
  await install.click();
  expect(await page.evaluate(() => window.applied)).toBe(0);
  await install.click();
  await expect.poll(() => page.evaluate(() => window.applied)).toBe(1);
});

test('a review that could not run says so', async ({ page }) => {
  await openReviewed(page, status({ agentUpdate: true, latest: '0.9.25', review: review({ to: '0.9.25', state: 'failed', verdict: null,
    error: 'Claude is not set up here' }) }));
  const popup = page.locator('#updPopup');
  await expect(popup).toContainText('Security check could not run');
  await expect(popup).toContainText('Claude is not set up here');
});

test('an agent built from a fork is not replaced: the popup says how to update it', async ({ page }) => {
  await page.goto('/settings/#shortcuts');
  await expect(page.locator('#save')).toBeVisible();
  await page.evaluate((st) => {
    const original = window.fetch;
    window.fetch = (url, options) => String(url) === '/api/update'
      ? Promise.resolve(Response.json({ status: st, auto: true, installed: true, securityReview: true, sourceBuild: true }))
      : original(url, options);
    return loadInfo();
  }, status({ agentUpdate: true, latest: '0.9.26', review: review({ to: '0.9.26' }) }));
  const popup = page.locator('#updPopup');
  await expect(popup).toContainText('git pull && ./scripts/install.sh --autostart');
  await expect(page.locator('#updPopupInstall')).toBeHidden();
});
