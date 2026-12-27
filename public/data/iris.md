# Iris flower measurements

The [iris lab](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#lab/iris) uses 150 flower records, with 50 observations per species. Edgar Anderson collected the measurements. R. A. Fisher used them in his 1936 paper on classification. The [R documentation](https://www.stat.ethz.ch/R-manual/R-devel/library/datasets/html/iris.html) describes their history.

**Attribution** · Fisher, R. (1936). [Iris](https://doi.org/10.24432/C56C76) [Dataset]. UCI Machine Learning Repository. Reused under [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/). The license applies to this dataset. [UCI dataset record](https://archive.ics.uci.edu/dataset/53/iris).

**Snapshot** · [UCI iris.data](https://archive.ics.uci.edu/ml/machine-learning-databases/iris/iris.data) has SHA-256 `6f608b71a7317216319b4d27b4d9bc84e6abd734eda7872b71a458569e2656c0`. LifeStack added a header, removed a blank line and used LF line endings. The 150 records retain their original order, values and labels. The packaged CSV has SHA-256 `b9c2c79bfac42185ece47e3c0ac4b646594eccc0cf279546dd336b626ec9e70c`.

UCI records differences from Fisher’s published table in rows 35 and 38. This edition uses the UCI values so readers can reproduce the examples with the same file. The book and lab use a one-based row number. Equal measurements can represent different flowers. Keep repeated rows when counting.

| Column | Meaning |
| --- | --- |
| `sepal_length_cm`, `sepal_width_cm` | Sepal dimensions in centimetres |
| `petal_length_cm`, `petal_width_cm` | Petal dimensions in centimetres |
| `species` | Source labels `Iris-setosa`, `Iris-versicolor` and `Iris-virginica` |

A threshold in the lab describes this particular sample. The equally sized groups give each species the same weight. The data alone cannot establish species frequencies in a meadow or evaluate the same rule on new flowers.
