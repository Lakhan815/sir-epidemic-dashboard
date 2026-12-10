**Jupyter Notebook can be found in the Data folder**

in order to use:
Have Node.js and Git downloaded

run: git clone https://github.com/Lakhan815/sir-epidemic-dashboard
then: cd sir-epidemic-dashboard

run: npm install

then: npm run dev
finally: open http://localhost:3000/ on ur browswer

This project investigates how COVID-19 spreads throughout a country by monitoring various factors such as the country’s susceptible, infected, and recovered rates.

Our data fits the SIR(Susceptible/Infected/Recovered) Epidemic model with these key parameters: 
Reproductive ratio R₀ (amount of people one infected person infects)
Transmission probability β (chance a person gets infected when meeting with an infected person)
Recovery rate γ (the proportion of infected people that recover daily)


Put together, these parameters help build an epidemic curve, which lets us see peaks in the disease, understand how transmission works, and how recovery works which is done so through the lens of government policies and their effects on these parameters

