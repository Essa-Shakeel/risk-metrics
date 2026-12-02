// Return and risk statistics for a price or return series. Pure math: no DOM, unit-tested in Node.
import { mean, stdev } from './fin.js';

/** Parse "date,value" lines or one value per line. Header rows, blanks and non-numbers are skipped. */
export function parseSeries(text) {
  const dates = [], values = [];
  for (const line of String(text || '').split(/\r?\n/)) {
    const cells = line.split(/[,;\t]/).map((c) => c.trim().replace(/^"|"$/g, '').replace(/[$%]/g, ''));
    const raw = cells[cells.length - 1];
    const v = raw === '' ? NaN : Number(raw);
    if (!Number.isFinite(v)) continue;
    dates.push(cells.length > 1 ? cells[0] : '');
    values.push(v);
  }
  return { dates, values };
}

/**
 * Statistics for one series. kind 'prices': values are closing prices. kind 'returns': values are
 * periodic returns in percent, and a growth index starting at 100 is built from them.
 * periods: 252 (daily), 52 (weekly) or 12 (monthly). rf: risk-free rate in percent a year.
 * Sharpe and Sortino use the arithmetic mean return. Downside deviation is measured against the
 * risk-free rate per period. Drawdowns are measured from the running peak.
 */
export function analyzeSeries({ dates = [], values = [] }, { kind = 'prices', periods = 12, rf = 0 } = {}) {
  const f = Number(periods) > 0 ? Number(periods) : 12;
  const rfAnnual = (Number(rf) || 0) / 100;
  let px = values, dt = dates;
  if (kind === 'returns') {
    px = [100];
    values.forEach((r) => px.push(px[px.length - 1] * (1 + r / 100)));
    dt = ['', ...dates];
  }
  if (px.length < 2 || px.some((p) => !(p > 0))) return { valid: false };

  const n = px.length - 1;
  const rets = px.slice(1).map((p, i) => p / px[i] - 1);
  const years = n / f;
  const total = px[n] / px[0] - 1;
  const cagr = (px[n] / px[0]) ** (1 / years) - 1;
  const ann = mean(rets) * f;
  const vol = stdev(rets) * Math.sqrt(f);
  const sharpe = vol > 0 ? (ann - rfAnnual) / vol : NaN;
  const mar = rfAnnual / f;
  const downside = Math.sqrt(rets.reduce((s, r) => s + Math.min(r - mar, 0) ** 2, 0) / n) * Math.sqrt(f);
  const sortino = downside > 0 ? (ann - rfAnnual) / downside : NaN;

  // Drawdown from the running peak. Recovery is the first later close back at that peak.
  let peak = px[0], peakIdx = 0, maxDD = 0, trough = 0, troughPeakIdx = 0, troughPeak = px[0];
  const drawdown = [], growth = [];
  px.forEach((p, i) => {
    if (p > peak) { peak = p; peakIdx = i; }
    const d = p / peak - 1;
    drawdown.push(d);
    growth.push((10000 * p) / px[0]);
    if (d < maxDD) { maxDD = d; trough = i; troughPeakIdx = peakIdx; troughPeak = peak; }
  });
  let recovery = -1;
  for (let i = trough + 1; maxDD < 0 && i < px.length; i++) if (px[i] >= troughPeak) { recovery = i; break; }

  const bestI = rets.indexOf(Math.max(...rets)), worstI = rets.indexOf(Math.min(...rets));
  return {
    valid: true,
    count: n,
    years,
    total,
    cagr,
    vol,
    sharpe,
    sortino,
    calmar: maxDD < 0 ? cagr / -maxDD : Infinity,
    maxDrawdown: maxDD,
    peakDate: dt[troughPeakIdx],
    troughDate: dt[trough],
    recoveryDate: recovery >= 0 ? dt[recovery] : '',
    recovered: recovery >= 0,
    best: { ret: rets[bestI], date: dt[bestI + 1] },
    worst: { ret: rets[worstI], date: dt[worstI + 1] },
    labels: dt,
    drawdown,
    growth,
  };
}
