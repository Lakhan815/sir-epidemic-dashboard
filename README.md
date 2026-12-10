# SIR Epidemic Dashboard

A dashboard showing how COVID-19 spread in nine countries, and whether government policies went along with changes in that spread.

## What's in the dashboard

- **Confirmed cases:** total reported cases over time.
- **Recoveries/Deaths:** reported outcomes.
- **SIR model:** a simulation of Susceptible, Infected and Recovered people.
- **Policy vs spread:** Pearson r between policy stringency and estimated β, with time lags and 2-week windows.
- **Rolling SIR:** the SIR model refit on 14-day windows.

## How the rolling SIR works

Each window starts from the observed S, I and R on its first day. β and γ are then fit by least squares so the model's total cases match reported cases on a log scale. A new window starts each day. The S, I and R graphs show back-to-back windows, while β, γ and R₀ show every window.

## Jupyter notebook

**The Jupyter notebook is in the [`data/`](data/) folder: [`data/CovidModeling.ipynb`](data/CovidModeling.ipynb).**

It contains the data cleaning, the SIR model fitting, the 14-day sliding window analysis and the graphs for individual countries.

## Running it

You need Node.js and Git.

```bash
git clone https://github.com/Lakhan815/sir-epidemic-dashboard
cd sir-epidemic-dashboard
npm install
npm run dev
```

Then open http://localhost:3000 in your browser.

## Data and limitations

Data comes from the [COVID-19 Data Hub](https://covid19datahub.io). Reporting differs between countries, and missing recovery data affects the SIR estimates. A correlation does not show that a policy caused a change.
