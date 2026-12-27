# Open data for LifeStack

The [iris lab](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#lab/iris) uses 150 flower records. See [iris measurements](./iris.md) for the UCI source, differences between editions, and the CC BY 4.0 attribution. The [CSV](./iris.csv) includes the measurements and species labels.

## Palmer penguins

LifeStack’s [field data lab](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#lab/penguins) uses the [unchanged teaching CSV](./penguins.csv) distributed by Allison Horst, Alison Hill and Kristen Gorman in [palmerpenguins](https://allisonhorst.github.io/palmerpenguins/reference/penguins.html). The observations come from Kristen Gorman and the Palmer Station Long Term Ecological Research program in the Palmer Archipelago, Antarctica, from 2007 to 2009.

### Source and terms

- [Source snapshot](https://github.com/allisonhorst/palmerpenguins/blob/8957207b78d6ccd1b4654a9dd9c9041b657478ab/inst/extdata/penguins.csv) · [CC0 dedication and reuse notes](https://allisonhorst.github.io/palmerpenguins/#license) · [Package license](https://github.com/allisonhorst/palmerpenguins/blob/8957207b78d6ccd1b4654a9dd9c9041b657478ab/DESCRIPTION)
- Gorman, Williams and Fraser (2014), [Ecological Sexual Dimorphism and Environmental Variability within a Community of Antarctic Penguins](https://doi.org/10.1371/journal.pone.0090081).
- Palmer Station Antarctica LTER and K. Gorman (2020). Environmental Data Initiative datasets for [Adélie](https://doi.org/10.6073/pasta/98b16d7d563f265cb52372c8ca99e60f), [Gentoo](https://doi.org/10.6073/pasta/7fca67fb28d56ee2ffa3d9370ebda689) and [Chinstrap](https://doi.org/10.6073/pasta/c14dfcfada8ea13a17536e73eb6fbe9e).
- SHA-256 of the packaged CSV is `f204db2c753b0937caac3cb35258562c14f073e4bbc76be24b4c51ce22767a93`.

### Reading the table

Each of 344 rows represents a penguin observation. The table records species, island, bill length and depth in millimetres, flipper length in millimetres, body mass in grams, sex and year. `NA` indicates a missing value. The lab keeps the original row order, shows how many rows were excluded for the chosen pair of variables and makes no imputations.

Try comparing all three species together, then view each separately. The islands and species are unevenly represented. Avoid attributing a pooled difference to an island alone. These data describe the surveyed birds and years.
