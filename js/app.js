// UI wiring for Portfolio Risk Metrics.
import { $, money, num, pct, kpis, table, readForm, onInput, ready } from './ui.js';
import { lineChart } from './chart.js';
import { analyzeSeries, parseSeries } from './calc.js';

const label = (d) => d || 'Start';

function render() {
  const f = readForm($('#inputs'));
  const r = analyzeSeries(parseSeries(f.data), { kind: f.kind, periods: f.periods, rf: f.rf });

  if (!r.valid) {
    kpis($('#kpis'), [{ label: 'Growth a year (CAGR)', value: 'n/a', tone: 'warn' }]);
    $('#verdict').textContent = 'Paste at least two prices, one per line, to see the statistics.';
    table($('#table'), ['Measure', 'Value'], []);
    return;
  }

  kpis($('#kpis'), [
    { label: 'Growth a year (CAGR)', value: pct(r.cagr), tone: 'main' },
    { label: 'Volatility', value: pct(r.vol) },
    { label: 'Sharpe ratio', value: num(r.sharpe, 2) },
    { label: 'Max drawdown', value: pct(r.maxDrawdown), tone: 'bad' },
  ]);

  const grown = money(r.growth[r.growth.length - 1]);
  const fall = r.maxDrawdown < 0
    ? `The largest fall was ${pct(r.maxDrawdown)}, from ${label(r.peakDate)} to ${label(r.troughDate)}${r.recovered ? `, back at the peak by ${r.recoveryDate}` : ', and it has not recovered yet'}.`
    : 'The series never fell below an earlier high.';
  $('#verdict').textContent = `From ${label(r.labels[0])} to the last point, $10,000 became ${grown}. ${fall}`;

  table($('#table'), ['Measure', 'Value'], [
    ['Total return', pct(r.total)],
    ['Years covered', `${num(r.years, 2)} yrs`],
    ['Sortino ratio', num(r.sortino, 2)],
    ['Calmar ratio', num(r.calmar, 2)],
    ['Best period', `${pct(r.best.ret)} ${r.best.date}`.trim()],
    ['Worst period', `${pct(r.worst.ret)} ${r.worst.date}`.trim()],
  ]);

  lineChart($('#growth'), {
    labels: r.labels,
    series: [{ name: 'Value of $10,000', data: r.growth }],
    x: label,
    y: (v) => money(v, 0),
  });
  lineChart($('#drawdown'), {
    labels: r.labels,
    series: [{ name: 'Drawdown', data: r.drawdown }],
    x: label,
    y: (v) => pct(v, 0),
  });
}

onInput($('#inputs'), render);
render();
ready();
