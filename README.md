# Portfolio Risk Metrics

Paste returns or prices; get CAGR, volatility, Sharpe, Sortino, max drawdown and Calmar.

**Live demo: [essa-shakeel.github.io/risk-metrics/](https://essa-shakeel.github.io/risk-metrics/)**

[![Portfolio Risk Metrics screenshot](assets/preview.png)](https://essa-shakeel.github.io/risk-metrics/)

[![tests](https://github.com/Essa-Shakeel/risk-metrics/actions/workflows/test.yml/badge.svg)](https://github.com/Essa-Shakeel/risk-metrics/actions/workflows/test.yml) ![license: MIT](https://img.shields.io/badge/license-MIT-blue) ![dependencies: 0](https://img.shields.io/badge/dependencies-0-brightgreen)

Tool #48 of **[Finance 100](https://github.com/Essa-Shakeel/finance-100)**: 100 free, open-source money tools by [Essa Shakeel](https://www.essashakeel.com). Category: Investing.

## Features

- Accepts dated prices or periodic returns, pasted from a spreadsheet
- CAGR, annualised volatility, Sharpe and Sortino ratios, and Calmar ratio
- Max drawdown with the peak, trough and recovery dates
- Best and worst period
- Growth of $10,000 and drawdown charts

## How it works

Returns are `P(t) / P(t-1) - 1`. CAGR is `(P_end / P_start)^(1/years) - 1`, volatility is the sample standard deviation times `sqrt(periods)`, and Sharpe is `(mean x periods - rf) / volatility`. Max drawdown is the lowest `P(t) / running peak - 1`.

The full method, assumptions and limits are on the page under **How it works**.

## Run it locally

No build step and no dependencies. It is plain HTML, CSS and JavaScript modules.

```bash
git clone https://github.com/Essa-Shakeel/risk-metrics.git
cd risk-metrics
npx serve .            # or: python -m http.server 8000
```

Then open the URL it prints. Browsers block JavaScript modules on `file://`, so you need a local server rather than double-clicking `index.html`.

## Tests

```bash
node --test "test/*.test.mjs"
```

All the math lives in `js/calc.js` as pure functions with unit tests in `test/`. `js/app.js` connects them to the page, and GitHub Actions runs the tests on every push.

```
index.html        page and inputs
js/calc.js        the finance math (pure, tested)
js/app.js         UI wiring
js/fin.js         shared finance helpers (PMT, NPV, IRR, ...)
js/ui.js          formatting, forms, CSV, local storage
js/chart.js       tiny canvas charts, no libraries
test/             node:test unit tests
```

## Privacy

Everything runs in your browser. No accounts, no tracking, no server: nothing you type leaves your device.

## Disclaimer

This is an educational tool, not financial, tax, legal or investment advice. Check the results against official sources or a qualified professional before you make decisions.

## Contributing

Issues and pull requests are welcome. Keep the zero-dependency approach and add a test for any change to `js/calc.js`.

## License

[MIT](LICENSE) © 2026 [Essa Shakeel](https://www.essashakeel.com)
