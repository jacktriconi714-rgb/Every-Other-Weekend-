import { test, openPage, assert, eq } from './run.mjs';

test('brandNameLeadsHero', async () => {
  for (const vp of [{ width: 1280, height: 800 }, { width: 390, height: 844 }]) {
    const { page } = await openPage('/', { viewport: vp });
    eq((await page.locator('#top h1').textContent()).trim().toLowerCase(), 'that sauce', 'h1');
    const [h1, tag] = await page.evaluate(() => [document.querySelector('#top h1'), document.querySelector('#top .hero-tagline')]
      .map((el) => parseFloat(getComputedStyle(el).fontSize)));
    assert(h1 > tag * 1.6, vp.width + ': brand ' + h1 + 'px vs tagline ' + tag + 'px');
  }
});

test('finalBrandTaglineAndMessage', async () => {
  for (const p of ['/', '/preorder.html', '/stores.html']) {
    const { page } = await openPage(p);
    const text = await page.evaluate(() => document.title + ' ' + document.body.textContent);
    assert(!/\bTitle\b|@title|Even (his|their) cooking|Good On Everything|We Checked/.test(text), p + ' still has the placeholder name or old tagline');
    assert(/That Sauce/.test(text), p + ' missing brand name');
  }
  const { page } = await openPage('/');
  eq((await page.locator('#top .hero-tagline').textContent()).trim(), 'Good on everything.');
  assert(/impressing a date/.test(await page.locator('#top .hero-lede').textContent()), 'hero message');
});

test('confirmationsOnByDefault', async () => {
  const { page } = await openPage('/');
  eq(await page.evaluate(() => EOW_CONFIG.confirmEmails), true);
});

test('oldNameAndDadAngleGone', async () => {
  for (const p of ['/', '/preorder.html', '/stores.html']) {
    const { page } = await openPage(p);
    const text = await page.evaluate(() => document.title + ' ' + document.body.textContent);
    const meta = await page.evaluate(() => [...document.querySelectorAll('meta')].map((m) => m.content || '').join(' '));
    const all = (text + ' ' + meta).replace(/everyotherweekendsauce@gmail\.com/gi, '').replace(/everyotherweekendco\.netlify\.app/gi, '');
    assert(!/every\s*other\s*weekend/i.test(all), p + ' still names Every Other Weekend');
    assert(!/\bdads?\b|dad’s|\bkids?\b|friday pickup|custody/i.test(all), p + ' still has the dad/kids angle');
  }
});

test('noDripOnTheName', async () => {
  for (const p of ['/', '/preorder.html', '/stores.html']) {
    const { page } = await openPage(p);
    eq(await page.locator('.drip').count(), 0, p + ' drip');
  }
});
