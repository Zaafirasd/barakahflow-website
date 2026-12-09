import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { JSDOM } from 'jsdom';

const widget = await readFile(new URL('../assets/zakat-landing.js', import.meta.url), 'utf8');
const dom = new JSDOM(`<!doctype html><body data-page-currency="USD">
  <form data-estimator>
    <input data-est-amount>
    <select data-est-currency><option>USD</option><option>CAD</option></select>
    <span data-est-result></span>
  </form>
  <span data-nisab="gold" data-grams="85"></span>
  <span data-nisab="silver" data-grams="595"></span>
  <span data-nisab-asof></span>
</body>`, { runScripts: 'outside-only', url: 'https://example.invalid' });

try {
  const { window } = dom;
  let stale = false;
  let offline = false;
  const requests = [];
  window.fetch = async url => {
    const currency = new URL(url).searchParams.get('currency');
    requests.push(currency);
    const factor = currency === 'CAD' ? 1.35 : 1;
    return {
      ok: !offline,
      json: async () => ({
        currency, isStale: stale, asOf: '2026-12-04T10:00:00Z',
        price_per_gram_gold: 100 * factor, price_per_gram_silver: factor,
      }),
    };
  };
  window.sessionStorage.setItem('bf_visited', '1');
  window.eval(widget);
  const { document } = window;
  const amount = document.querySelector('[data-est-amount]');
  const result = document.querySelector('[data-est-result]');
  const currency = document.querySelector('[data-est-currency]');
  const threshold = document.querySelector('[data-nisab="gold"]');
  const quote = document.querySelector('[data-nisab-asof]');
  const settle = () => new Promise(resolve => setImmediate(resolve));
  const changeCurrency = code => {
    currency.value = code;
    currency.dispatchEvent(new window.Event('change'));
    return settle();
  };

  assert.equal(result.getAttribute('role'), 'status');
  assert.match(document.querySelector('form').textContent, /completed lunar year, nisab already met/);
  for (const [value, estimate] of [['10,000', '250.00'], ['10000.01', '250.01'], ['8500', '212.50'], ['500', '12.50']]) {
    amount.value = value;
    amount.dispatchEvent(new window.Event('input'));
    assert(result.textContent.endsWith(estimate), value);
    assert.equal(amount.hasAttribute('aria-invalid'), false);
  }
  for (const value of ['1e5', '1.2.3', '0x100', '-100', '12,34']) {
    amount.value = value;
    amount.dispatchEvent(new window.Event('input'));
    assert.equal(amount.getAttribute('aria-invalid'), 'true', value);
    assert.match(result.textContent, /Enter a nonnegative amount/);
  }
  await changeCurrency('CAD');
  assert.match(threshold.textContent, /CA\$11,475\.00/);
  assert.match(quote.textContent, /Market observation 2026-12-04/);
  stale = true;
  await changeCurrency('USD');
  assert.equal(threshold.textContent, '—');
  assert.match(quote.textContent, /unavailable in USD/);
  offline = true;
  await changeCurrency('CAD');
  assert.equal(threshold.textContent, '—');
  assert.match(quote.textContent, /unavailable in CAD/);
  assert.deepEqual(requests, ['USD', 'CAD', 'USD', 'CAD']);
  console.log('PASS: archived estimate assumptions, rounding, invalid input, currency, quote freshness and status.');
} finally {
  dom.window.close();
}
