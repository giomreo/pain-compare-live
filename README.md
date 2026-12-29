<div align="center">

<a href="https://giomreo.github.io/pain-compare-live/"><img src="img/preview.png" alt="PAIN.compare: how much do farmed animals suffer, next to all human disease?" width="100%"></a>

## **[Open the tool →](https://giomreo.github.io/pain-compare-live/)**

**https://giomreo.github.io/pain-compare-live/**

An open tool for charities, funders, researchers and anyone curious. Work in progress.

</div>

---

## The main result

> **With our method and default assumptions, the suffering of farmed chickens and shrimp equals about 152% of all human disease and injury.**
>
> It exceeds all human disease and injury in 47 of 100 simulations. 90 of 100 simulations fall between **3.9% and 586%**, and the middle one is 94%.

The range is very wide, so please quote it together with the figure. The simulations hold the pain weights, the number of chickens and the exchange rate between animal and human units fixed, so the real uncertainty is larger.

<a href="https://giomreo.github.io/pain-compare-live/#results"><img src="img/results.png" alt="The Results page: farmed chickens, farmed shrimp and all human causes, in DALYs a year" width="100%"></a>

## What it answers

- **Is animal suffering bigger than human disease?** The two on one scale, with the uncertainty shown.
- **Which animals suffer the most?** All together, shrimp. One by one, chickens. Only these two are in the totals so far.
- **Where does the pain come from?** By cause, farm type, pain level and country.
- **What if I see it differently?** Change the assumptions and watch the result move.
- **Can I check the numbers?** Every file, step and choice is shown, down to the lines of the source files.

## How it works

1. **Time in pain:** how long an animal spends at each of four levels, from annoying to excruciating.
2. **Weighting:** worse pain counts for more. The total is then adjusted for the chance that the animal can feel, and how strongly.
3. **Scale:** multiplied by the number of animals farmed, this gives **SADs**, or Suffering-Adjusted Days.
4. **Comparison:** 496 SADs are counted as one **DALY**, a year of healthy life lost to human disease or injury. This rate is our own placeholder, as we found no published one.

It counts pain only, not early death or good moments. It does not say how much a life is worth, or where help does the most good.

The method builds on [Ambitious Impact's Suffering-Adjusted Days](https://research.ambitiousimpact.com/ambitious-impact-eval/suffering-adjusted-days-methodology).

## Sources and licences

The **Data** tab of the tool names the source of every file. Each file in `data/` keeps the terms of its source.

| Source | Used for | Licence |
|---|---|---|
| [FAOSTAT and FAO](https://www.fao.org/faostat/) | Numbers of animals, farming systems | CC BY 4.0, with credit |
| [Welfare Footprint Institute](https://welfarefootprint.org/datasets) | Time in pain of chickens | CC BY 4.0, with credit |
| [IHME, Global Burden of Disease 2023](https://www.healthdata.org/research-analysis/gbd) | Human disease and injury | Non-commercial use only |
| [Rethink Priorities](https://rethinkpriorities.org/) | Shrimp, chance of sentience, welfare ranges | No licence found for the shrimp files; other material not checked |
| [Ambitious Impact](https://research.ambitiousimpact.com/) working sheets | Early time-in-pain estimates, pain weights | No licence found |
| EFSA, European Commission, Our World in Data, Faunalytics, Guyonnet (via Compassion in World Farming), Fishcount and others | Rabbits, farming systems, numbers, slaughter | Not checked one by one |
| Natural Earth | Country outlines on the maps | Public domain |
| Fonts in `fonts/` | The look of the page | SIL Open Font License, see `fonts/OFL.txt` |

The [MIT licence](LICENSE) covers **the code only**.

## Found an error?

Please [open an issue](https://github.com/giomreo/pain-compare-live/issues/new). Say which page or number it is, what you think it should be, and the source if you have one. Disagreements about assumptions are welcome too.

## Run it on your computer

It is a plain web page (HTML, CSS and JavaScript). In this folder, run `python3 -m http.server` and open the address it gives.
