const { test, expect } = require('@playwright/test');

// The panel bundles its typeface (www/fonts.css, registered as "PhoneBox Sans") so it looks the same on every phone.
test('the panel draws its text in the bundled typeface', async ({ page }) => {
  await page.goto('/panel/');
  const loaded = await page.evaluate(async () => {
    const faces = await document.fonts.load('16px "PhoneBox Sans"', 'Aa 0123');
    return faces.length > 0 && faces.every((f) => f.status === 'loaded');
  });
  expect(loaded).toBe(true);
  expect(await page.evaluate(() => getComputedStyle(document.body).fontFamily)).toMatch(/^"PhoneBox Sans"/);
});

test('the typeface keeps figures the same width, so live numbers do not jitter', async ({ page }) => {
  await page.goto('/panel/');
  const widths = await page.evaluate(async () => {
    await document.fonts.load('16px "PhoneBox Sans"', '0123456789');
    return [...'0123456789'].map((d) => {
      const e = document.createElement('span');
      e.style.cssText = 'font: 16px "PhoneBox Sans"; font-variant-numeric: tabular-nums; position: absolute';
      e.textContent = d;
      document.body.append(e);
      const w = e.getBoundingClientRect().width;
      e.remove();
      return w.toFixed(2);
    });
  });
  expect(new Set(widths).size).toBe(1);
});
