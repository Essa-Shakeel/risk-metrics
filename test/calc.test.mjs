import { test } from 'node:test';
import assert from 'node:assert/strict';
import { analyzeSeries, parseSeries } from '../js/calc.js';

const near = (a, b, tol) => assert.ok(Math.abs(a - b) <= tol, `expected ${b}, got ${a}`);

// Two monthly moves of +10% and -10%: 100 -> 110 -> 99.
// Mean return 0. Sample variance = (0.1^2 + 0.1^2) / (2 - 1) = 0.02, so stdev = 0.141421.
// Annualised with sqrt(12): 0.141421 x 3.464102 = 0.489898.
const swing = { dates: ['2024-01', '2024-02', '2024-03'], values: [100, 110, 99] };

test('prices [100, 120, 90, 130]: max drawdown -25%, from the 120 peak to 90, recovered at 130', () => {
  const r = analyzeSeries({ dates: ['2024-01', '2024-02', '2024-03', '2024-04'], values: [100, 120, 90, 130] }, { periods: 12 });
  near(r.maxDrawdown, -0.25, 1e-9);
  assert.equal(r.peakDate, '2024-02');
  assert.equal(r.troughDate, '2024-03');
  assert.equal(r.recoveryDate, '2024-04');
  assert.equal(r.recovered, true);
});

test('prices [100, 200] over one annual period: CAGR and total return are both 100%', () => {
  const r = analyzeSeries({ dates: [], values: [100, 200] }, { periods: 1 });
  near(r.cagr, 1, 1e-9);
  near(r.total, 1, 1e-9);
});

test('two moves of +10% and -10% have 48.99% annualised volatility', () => {
  near(analyzeSeries(swing, { periods: 12 }).vol, 0.4899, 0.0001);
});

test('Sharpe with a 12% risk-free rate: (0 - 0.12) / 0.4899 = -0.2449', () => {
  near(analyzeSeries(swing, { periods: 12, rf: 12 }).sharpe, -0.2449, 0.0001);
});

test('Sortino with a 12% risk-free rate: downside deviation sqrt(0.0726) = 0.2694, so -0.4454', () => {
  // Monthly target 1%. Only the -10% move is below it: (-0.11)^2 / 2 = 0.00605 per month, x 12 = 0.0726.
  near(analyzeSeries(swing, { periods: 12, rf: 12 }).sortino, -0.44536, 0.0001);
});

test('empty series is invalid, and a flat series has no drawdown', () => {
  assert.equal(analyzeSeries({ dates: [], values: [] }).valid, false);
  const flat = analyzeSeries({ dates: [], values: [100, 100, 100] }, { periods: 12 });
  assert.equal(flat.maxDrawdown, 0);
  assert.equal(flat.calmar, Infinity);
});

test('parseSeries skips the header row and blank lines', () => {
  const s = parseSeries('Month,Close\n2024-01,100\n2024-02,120\n\n');
  assert.deepEqual(s.values, [100, 120]);
  assert.deepEqual(s.dates, ['2024-01', '2024-02']);
});
