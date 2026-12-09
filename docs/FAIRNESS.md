# Match odds

Primary-match share over 200,000 uniformly generated answer patterns, using the production hybrid metric and deterministic familiarity selector (`FAMILIARITY_MATCH_MARGIN = 0.02`). This is a repeatable stress test, **not an estimate of real-user results**: no real response data is collected or modeled.

The similarity ranking does not use fame. The primary is the highest-fame character within 0.02 of the top match in the selected pool, so the chosen result can lose at most two percentage points of normalized similarity, except for the all-neutral everyman pool. No draw or random selection is used.

Runs: 200,000 uniform answer sets

| Rank | Character               | Slug                      | Fame |  Share |  1 in |
| ---: | ----------------------- | ------------------------- | ---: | -----: | ----: |
|    1 | Éowyn                   | `eowyn`                   | 0.90 | 3.174% |    32 |
|    2 | Galadriel               | `galadriel`               | 1.00 | 2.947% |    34 |
|    3 | Orodreth                | `orodreth`                | 0.50 | 2.440% |    41 |
|    4 | Elwë Singollo           | `elwe-thingol`            | 1.00 | 2.228% |    45 |
|    5 | Peregrin Took           | `pippin-took`             | 1.00 | 2.147% |    47 |
|    6 | Bilbo Baggins           | `bilbo-baggins`           | 1.00 | 2.139% |    47 |
|    7 | Nienor Níniel           | `nienor`                  | 0.75 | 2.071% |    48 |
|    8 | Meriadoc Brandybuck     | `merry-brandybuck`        | 1.00 | 2.048% |    49 |
|    9 | Shelob                  | `shelob`                  | 0.70 | 1.969% |    51 |
|   10 | Aredhel                 | `aredhel`                 | 0.65 | 1.948% |    51 |
|   11 | Thranduil               | `thranduil`               | 0.95 | 1.936% |    52 |
|   12 | Maglor                  | `maglor`                  | 0.90 | 1.800% |    56 |
|   13 | Mim                     | `mim`                     | 0.70 | 1.795% |    56 |
|   14 | Isildur                 | `isildur`                 | 0.95 | 1.742% |    57 |
|   15 | Bifur                   | `bifur`                   | 0.95 | 1.690% |    59 |
|   16 | Celeborn                | `celeborn`                | 0.95 | 1.575% |    63 |
|   17 | Erendis                 | `erendis`                 | 0.55 | 1.572% |    64 |
|   18 | Gríma Wormtongue        | `grima-wormtongue`        | 0.50 | 1.570% |    64 |
|   19 | Vána                    | `vana`                    | 0.40 | 1.552% |    64 |
|   20 | Mandos                  | `mandos`                  | 0.70 | 1.550% |    65 |
|   21 | Éomer                   | `eomer`                   | 1.00 | 1.533% |    65 |
|   22 | Bombur                  | `bombur`                  | 0.60 | 1.528% |    65 |
|   23 | Denethor II             | `denethor`                | 0.90 | 1.512% |    66 |
|   24 | Celebrimbor             | `celebrimbor`             | 0.90 | 1.477% |    68 |
|   25 | Míriel                  | `miriel`                  | 0.55 | 1.457% |    69 |
|   26 | Lórien                  | `lorien-vala`             | 0.40 | 1.391% |    72 |
|   27 | Treebeard               | `treebeard`               | 1.00 | 1.311% |    76 |
|   28 | Barahir                 | `barahir`                 | 0.70 | 1.239% |    81 |
|   29 | Arien                   | `arien`                   | 0.40 | 1.208% |    83 |
|   30 | Yavanna                 | `yavanna`                 | 0.70 | 1.190% |    84 |
|   31 | Gollum                  | `gollum`                  | 1.00 | 1.186% |    84 |
|   32 | Ossë                    | `osse`                    | 0.40 | 1.122% |    89 |
|   33 | Vairë                   | `vaire`                   | 0.40 | 1.115% |    90 |
|   34 | Gimli                   | `gimli`                   | 1.00 | 1.108% |    90 |
|   35 | Dior                    | `dior`                    | 0.70 | 1.028% |    97 |
|   36 | Nessa                   | `nessa`                   | 0.40 | 1.020% |    98 |
|   37 | Finarfin                | `finarfin`                | 0.70 | 1.016% |    98 |
|   38 | Varda                   | `varda`                   | 0.70 | 0.972% |   103 |
|   39 | Ilmarë                  | `ilmare`                  | 0.40 | 0.967% |   103 |
|   40 | Morwen Eledhwen         | `morwen`                  | 0.70 | 0.962% |   104 |
|   41 | Tulkas                  | `tulkas`                  | 0.55 | 0.961% |   104 |
|   42 | Finwë                   | `finwe`                   | 0.70 | 0.955% |   105 |
|   43 | Beorn                   | `beorn`                   | 1.00 | 0.911% |   110 |
|   44 | Nienna                  | `nienna`                  | 0.55 | 0.906% |   110 |
|   45 | Arwen Undómiel          | `arwen`                   | 1.00 | 0.894% |   112 |
|   46 | Azog                    | `azog`                    | 0.85 | 0.887% |   113 |
|   47 | Aldarion                | `aldarion`                | 0.55 | 0.847% |   118 |
|   48 | Bard the Bowman         | `bard`                    | 1.00 | 0.819% |   122 |
|   49 | Lotho Sackville-Baggins | `lotho-sackville-baggins` | 0.55 | 0.819% |   122 |
|   50 | Finduilas               | `finduilas`               | 0.70 | 0.800% |   125 |
|   51 | Idril Celebrindal       | `idril`                   | 0.80 | 0.799% |   125 |
|   52 | Finduilas               | `finduilas-gondor`        | 0.55 | 0.774% |   129 |
|   53 | Balin                   | `balin`                   | 0.95 | 0.771% |   130 |
|   54 | Maeglin                 | `maeglin`                 | 0.70 | 0.765% |   131 |
|   55 | Ori                     | `ori`                     | 0.65 | 0.745% |   134 |
|   56 | Salmar                  | `salmar`                  | 0.40 | 0.737% |   136 |
|   57 | Fíli                    | `fili`                    | 0.95 | 0.711% |   141 |
|   58 | Bolg                    | `bolg`                    | 0.55 | 0.690% |   145 |
|   59 | Legolas Greenleaf       | `legolas`                 | 1.00 | 0.672% |   149 |
|   60 | Tom Bombadil            | `tom-bombadil`            | 0.84 | 0.655% |   153 |
|   61 | Boromir                 | `boromir`                 | 1.00 | 0.635% |   157 |
|   62 | Caranthir               | `caranthir`               | 0.55 | 0.623% |   161 |
|   63 | Mouth of Sauron         | `mouth-of-sauron`         | 0.95 | 0.601% |   166 |
|   64 | Rían                    | `rian`                    | 0.55 | 0.595% |   168 |
|   65 | Théoden                 | `theoden`                 | 1.00 | 0.564% |   177 |
|   66 | Turgon                  | `turgon`                  | 0.80 | 0.559% |   179 |
|   67 | Celegorm                | `celegorm`                | 0.55 | 0.547% |   183 |
|   68 | Haldir                  | `haldir`                  | 0.95 | 0.546% |   183 |
|   69 | Tilion                  | `tilion`                  | 0.40 | 0.509% |   197 |
|   70 | Melian                  | `melian`                  | 1.00 | 0.498% |   201 |
|   71 | Aulë                    | `aule`                    | 0.70 | 0.494% |   202 |
|   72 | Tar-Ancalimë            | `tar-ancalime`            | 0.40 | 0.487% |   206 |
|   73 | Anárion                 | `anarion`                 | 0.90 | 0.485% |   206 |
|   74 | Helm Hammerhand         | `helm-hammerhand`         | 0.55 | 0.483% |   207 |
|   75 | Elrond                  | `elrond`                  | 1.00 | 0.457% |   219 |
|   76 | Alatar                  | `alatar`                  | 0.40 | 0.428% |   234 |
|   77 | Óin                     | `oin`                     | 0.95 | 0.394% |   254 |
|   78 | Lúthien Tinúviel        | `luthien`                 | 0.90 | 0.392% |   255 |
|   79 | Faramir                 | `faramir`                 | 1.00 | 0.382% |   262 |
|   80 | Elros Tar-Minyatur      | `elros`                   | 0.70 | 0.374% |   267 |
|   81 | Smaug                   | `smaug`                   | 1.00 | 0.360% |   277 |
|   82 | Dwalin                  | `dwalin`                  | 0.95 | 0.358% |   279 |
|   83 | Glóin                   | `gloin`                   | 0.95 | 0.340% |   295 |
|   84 | Mablung                 | `mablung`                 | 0.70 | 0.340% |   295 |
|   85 | Beren                   | `beren`                   | 0.80 | 0.331% |   302 |
|   86 | Thráin II               | `thrain-ii`               | 0.55 | 0.330% |   303 |
|   87 | Dori                    | `dori`                    | 0.95 | 0.320% |   313 |
|   88 | Uinen                   | `uinen`                   | 0.40 | 0.318% |   314 |
|   89 | Radagast                | `radagast`                | 0.95 | 0.314% |   319 |
|   90 | Curufin                 | `curufin`                 | 0.55 | 0.292% |   342 |
|   91 | Thuringwethil           | `thuringwethil`           | 0.40 | 0.289% |   346 |
|   92 | Thorin Oakenshield      | `thorin-oakenshield`      | 1.00 | 0.281% |   356 |
|   93 | Eönwë                   | `eonwe`                   | 0.40 | 0.267% |   374 |
|   94 | Fingolfin               | `fingolfin`               | 0.80 | 0.247% |   406 |
|   95 | Imrahil                 | `imrahil`                 | 0.84 | 0.239% |   418 |
|   96 | Saruman                 | `saruman`                 | 1.00 | 0.239% |   418 |
|   97 | Estë                    | `este`                    | 0.40 | 0.232% |   430 |
|   98 | Maedhros                | `maedhros`                | 0.80 | 0.215% |   464 |
|   99 | Dáin Ironfoot           | `dain-ironfoot`           | 0.95 | 0.204% |   490 |
|  100 | Ungoliant               | `ungoliant`               | 0.80 | 0.202% |   494 |
|  101 | Finrod Felagund         | `finrod-felagund`         | 0.80 | 0.201% |   498 |
|  102 | Shagrat                 | `shagrat`                 | 0.55 | 0.201% |   498 |
|  103 | Cirion                  | `cirion`                  | 0.55 | 0.199% |   503 |
|  104 | Carcharoth              | `carcharoth`              | 0.70 | 0.185% |   539 |
|  105 | Galdor of the Havens    | `galdor-of-havens`        | 0.55 | 0.178% |   563 |
|  106 | Durin's Bane            | `durins-bane`             | 0.95 | 0.174% |   575 |
|  107 | Castamir                | `castamir`                | 0.40 | 0.167% |   601 |
|  108 | Oromë                   | `orome`                   | 0.55 | 0.164% |   610 |
|  109 | Ulmo                    | `ulmo`                    | 0.55 | 0.161% |   619 |
|  110 | Elwing                  | `elwing`                  | 0.80 | 0.142% |   707 |
|  111 | Bëor                    | `beor`                    | 0.55 | 0.134% |   749 |
|  112 | Durin I                 | `durin-i`                 | 0.70 | 0.132% |   758 |
|  113 | Elendil                 | `elendil`                 | 0.95 | 0.127% |   791 |
|  114 | Amras                   | `amras`                   | 0.55 | 0.113% |   881 |
|  115 | Kíli                    | `kili`                    | 0.95 | 0.110% |   913 |
|  116 | Nerdanel                | `nerdanel`                | 0.55 | 0.107% |   930 |
|  117 | Glorfindel              | `glorfindel`              | 0.84 | 0.101% |   990 |
|  118 | Túrin Turambar          | `turin-turambar`          | 0.80 | 0.096% |  1042 |
|  119 | Ar-Pharazôn             | `ar-pharazon`             | 0.90 | 0.094% |  1064 |
|  120 | Gandalf                 | `gandalf`                 | 1.00 | 0.093% |  1070 |
|  121 | Húrin Thalion           | `hurin-thalion`           | 0.80 | 0.085% |  1170 |
|  122 | Gothmog                 | `gothmog`                 | 0.60 | 0.069% |  1439 |
|  123 | Aegnor                  | `aegnor`                  | 0.55 | 0.065% |  1538 |
|  124 | Manwë                   | `manwe`                   | 0.70 | 0.060% |  1653 |
|  125 | Galdor                  | `galdor`                  | 0.55 | 0.057% |  1754 |
|  126 | Amandil                 | `amandil`                 | 0.50 | 0.056% |  1770 |
|  127 | Silmariën               | `silmarien`               | 0.55 | 0.053% |  1869 |
|  128 | Beleg Cúthalion         | `beleg-strongbow`         | 0.70 | 0.052% |  1942 |
|  129 | Glaurung                | `glaurung`                | 0.70 | 0.051% |  1961 |
|  130 | Gil-galad               | `gil-galad`               | 0.95 | 0.045% |  2198 |
|  131 | Ecthelion               | `ecthelion`               | 0.70 | 0.043% |  2326 |
|  132 | Fingon                  | `fingon`                  | 0.70 | 0.034% |  2899 |
|  133 | Morgoth                 | `morgoth`                 | 1.00 | 0.034% |  2941 |
|  134 | Elladan                 | `elladan`                 | 0.84 | 0.034% |  2985 |
|  135 | Círdan                  | `cirdan`                  | 0.80 | 0.032% |  3175 |
|  136 | Gwindor                 | `gwindor`                 | 0.70 | 0.032% |  3175 |
|  137 | Fëanor                  | `feanor`                  | 1.00 | 0.030% |  3333 |
|  138 | Hador                   | `hador`                   | 0.70 | 0.027% |  3704 |
|  139 | Khamul                  | `khamul`                  | 0.55 | 0.025% |  4000 |
|  140 | Eärendil                | `earendil`                | 0.85 | 0.024% |  4167 |
|  141 | Aragorn                 | `aragorn`                 | 1.00 | 0.022% |  4545 |
|  142 | Witch-king of Angmar    | `witch-king`              | 1.00 | 0.021% |  4762 |
|  143 | Sauron                  | `sauron`                  | 1.00 | 0.011% |  9091 |
|  144 | Tuor                    | `tuor`                    | 0.80 | 0.009% | 11765 |
|  145 | Frodo Baggins           | `frodo`                   | 1.00 | 0.006% | 15385 |
|  146 | Eorl the Young          | `eorl`                    | 0.55 | 0.005% | 22222 |
|  147 | Huan                    | `huan`                    | 0.70 | 0.005% | 22222 |
|  148 | Samwise Gamgee          | `samwise-gamgee`          | 1.00 | 0.004% | 25000 |
|  149 | Huor                    | `huor`                    | 0.70 | 0.003% | 33333 |
|  150 | Amrod                   | `amrod`                   | 0.55 | 0.000% | never |
|  151 | Angrod                  | `angrod`                  | 0.55 | 0.000% | never |
|  152 | Bofur                   | `bofur`                   | 0.95 | 0.000% | never |
|  153 | Elrohir                 | `elrohir`                 | 0.84 | 0.000% | never |
|  154 | Nori                    | `nori`                    | 0.95 | 0.000% | never |
|  155 | Pallando                | `pallando`                | 0.40 | 0.000% | never |

Top: Éowyn 3.174%
Bottom: Pallando 0.000%
Characters at 0%: 6
Below 0.1%: 38
Below 0.25%: 62
Below 0.5%: 86
Top 10 share: 23.1%
Top 20 share: 39.9%
Entropy: 6.533 bits
Effective cast: 92.6
Familiarity margin: 0.02
Average similarity loss from best match: 0.003

## Reading the table

- These are shares over synthetic answer patterns, not a claim about which characters real users resemble or prefer. The uniform sampler gives unusual and central profiles equal weight; people do not answer uniformly.
- Six characters receive no wins in this run. They are identical-vector characters with equal fame, so the deterministic slug tie-break always prefers the same one in each group; this is a structural limit of the current vectors, not evidence about real users. The exact-profile test confirms 149 of 155 characters win when the answers reproduce their own vector; the six misses are exactly these characters.
- The familiarity cap improves some well-known matches, but cannot make every famous character common without letting fame override a meaningful personality-score gap. For example, Aragorn is still rare in this stress test; changing that responsibly would require evidence about actual responses or reviewing the character/question vectors, not simply widening the cap.
- The average similarity loss from the raw top match is 0.003, below the 0.02 maximum. The primary is deterministic; identical answers always return the same character.

Reproduce with:

```bash
npm run odds -- 200000
npm test
```
