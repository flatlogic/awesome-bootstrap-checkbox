import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const require = createRequire(import.meta.url);
const library = fileURLToPath(new URL('../awesome-bootstrap-checkbox.css', import.meta.url));
const bootstrap = require.resolve('bootstrap/dist/css/bootstrap.min.css');
let browser;

before(async () => {
  browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH });
});
after(async () => { await browser?.close(); });

function form(legacy) {
  const checkbox = legacy ? 'checkbox' : 'form-check abc-checkbox';
  const radio = legacy ? 'radio' : 'form-check abc-radio';
  const inputClass = legacy ? 'styled' : 'form-check-input';
  return `<!doctype html><html lang="en"><title>Control fixture</title><body>
    <form style="padding: 24px">
      <div class="${checkbox}">
        <input class="${inputClass}" type="checkbox" id="updates" name="updates" value="on">
        <label class="form-check-label" for="updates">Email updates</label>
      </div>
      <fieldset disabled><div class="${checkbox}">
        <input class="${inputClass}" id="locked" type="checkbox" name="locked" checked>
        <label class="form-check-label" for="locked">Locked</label>
      </div></fieldset>
      <div class="${radio}">
        <input class="${inputClass}" name="cycle" type="radio" id="daily" value="daily" checked>
        <label class="form-check-label" for="daily">Daily</label>
      </div>
      <div class="${radio}">
        <input class="${inputClass}" name="cycle" type="radio" id="weekly" value="weekly">
        <label class="form-check-label" for="weekly">Weekly</label>
      </div>
      <div class="${checkbox}">
        <input class="${inputClass}" id="single" type="checkbox" aria-label="Select row"><label for="single"></label>
      </div>
      <div><label for="plain">Plain input</label><input id="plain" type="checkbox"></div>
    </form></body></html>`;
}

for (const [environment, framework] of [['standalone', null], ['Bootstrap', bootstrap]]) {
  for (const legacy of [true, false]) {
    test(`${environment} with ${legacy ? 'legacy' : 'abc'} classes`, async (t) => {
      const page = await browser.newPage({ reducedMotion: 'reduce' });
      t.after(() => page.close());
      page.setDefaultTimeout(5000);
      await page.setContent(form(legacy));
      if (framework) await page.addStyleTag({ path: framework });

      const plain = page.getByRole('checkbox', { name: 'Plain input' });
      function nativeStyle(input) {
        const style = getComputedStyle(input);
        return [style.appearance, style.opacity, style.width, style.height, style.position];
      }
      const original = await plain.evaluate(nativeStyle);
      await page.addStyleTag({ path: library });
      assert.deepEqual(await plain.evaluate(nativeStyle), original, 'unrelated checkboxes keep their appearance');

      const updates = page.getByRole('checkbox', { name: 'Email updates' });
      const row = page.locator('div').filter({ has: updates }).first();
      const unfocused = await row.screenshot();
      await page.keyboard.press('Tab');
      assert.ok(await updates.evaluate(input => input === document.activeElement));
      assert.ok(!unfocused.equals(await row.screenshot()), 'keyboard focus has a visible indicator');

      await page.keyboard.press('Space');
      assert.ok(await updates.isChecked());
      await page.locator('label[for=updates]').click();
      assert.equal(await updates.isChecked(), false);

      const locked = page.getByRole('checkbox', { name: 'Locked' });
      assert.ok(await locked.isDisabled());
      await page.locator('label[for=locked]').click({ force: true });
      assert.ok(await locked.isChecked());

      await page.getByRole('radio', { name: 'Daily' }).focus();
      await page.keyboard.press('ArrowDown');
      assert.ok(await page.getByRole('radio', { name: 'Weekly' }).isChecked());
      assert.deepEqual(await page.locator('form').evaluate(f => [...new FormData(f)]), [['cycle', 'weekly']]);
      await page.locator('form').evaluate(f => f.reset());
      assert.ok(await page.getByRole('radio', { name: 'Daily' }).isChecked());

      const single = page.getByRole('checkbox', { name: 'Select row' });
      await single.click();
      assert.ok(await single.isChecked(), 'the visible standalone box receives pointer input');

      const input = await updates.boundingBox();
      const label = await page.locator('label[for=updates]').boundingBox();
      assert.ok(input.width > 0 && input.x + input.width <= label.x + 1, 'the input sits before its label');

      for (const mode of ['light', 'dark', 'forced colors']) {
        await page.emulateMedia({ colorScheme: mode === 'dark' ? 'dark' : 'light', forcedColors: mode === 'forced colors' ? 'active' : 'none' });
        await page.locator('html').evaluate((html, theme) => { html.dataset.bsTheme = theme; }, mode === 'dark' ? 'dark' : 'light');
        await updates.evaluate(input => { input.indeterminate = false; input.checked = false; });
        const empty = await updates.screenshot();
        await updates.evaluate(input => { input.checked = true; });
        const checked = await updates.screenshot();
        await updates.evaluate(input => { input.indeterminate = true; });
        const mixed = await updates.screenshot();
        assert.ok(!empty.equals(checked) && !checked.equals(mixed) && !empty.equals(mixed),
          `the checkbox visibly distinguishes unchecked, checked and mixed in ${mode}`);
      }
    });
  }
}
