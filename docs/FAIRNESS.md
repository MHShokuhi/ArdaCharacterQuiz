# Match odds

Primary-match share over 200,000 uniformly generated answer patterns, using the production hybrid metric and deterministic familiarity selector (`FAMILIARITY_MATCH_MARGIN = 0.02`). This is a repeatable stress test, **not an estimate of real-user results**: no real response data is collected or modeled.

The similarity ranking does not use fame. The primary is the highest-fame character within 0.02 of the top match in the selected pool, so the chosen result can lose at most two percentage points of normalized similarity, except for the all-neutral everyman pool. No draw or random selection is used.

Runs: 200,000 uniform answer sets

| Rank | Character               | Slug                      | Fame |  Share |  1 in |
| ---: | ----------------------- | ------------------------- | ---: | -----: | ----: |
|    1 | Éowyn                   | `eowyn`                   | 0.80 | 2.683% |    37 |
|    2 | Gollum                  | `gollum`                  | 0.80 | 2.256% |    44 |
|    3 | Bilbo Baggins           | `bilbo-baggins`           | 0.90 | 2.213% |    45 |
|    4 | Gandalf                 | `gandalf`                 | 1.00 | 2.010% |    50 |
|    5 | Lúthien Tinúviel        | `luthien`                 | 0.90 | 1.972% |    51 |
|    6 | Varda                   | `varda`                   | 0.75 | 1.889% |    53 |
|    7 | Galadriel               | `galadriel`               | 0.70 | 1.837% |    54 |
|    8 | Celebrimbor             | `celebrimbor`             | 0.90 | 1.819% |    55 |
|    9 | Maeglin                 | `maeglin`                 | 0.70 | 1.764% |    57 |
|   10 | Treebeard               | `treebeard`               | 1.00 | 1.657% |    60 |
|   11 | Yavanna                 | `yavanna`                 | 0.70 | 1.630% |    61 |
|   12 | Radagast                | `radagast`                | 0.70 | 1.593% |    63 |
|   13 | Melian                  | `melian`                  | 0.90 | 1.508% |    66 |
|   14 | Celeborn                | `celeborn`                | 0.95 | 1.474% |    68 |
|   15 | Isildur                 | `isildur`                 | 0.95 | 1.472% |    68 |
|   16 | Legolas Greenleaf       | `legolas`                 | 1.00 | 1.447% |    69 |
|   17 | Éomer                   | `eomer`                   | 1.00 | 1.442% |    69 |
|   18 | Gríma Wormtongue        | `grima-wormtongue`        | 0.40 | 1.426% |    70 |
|   19 | Saruman                 | `saruman`                 | 0.80 | 1.361% |    73 |
|   20 | Fëanor                  | `feanor`                  | 0.95 | 1.343% |    74 |
|   21 | Nienor Níniel           | `nienor`                  | 0.75 | 1.304% |    77 |
|   22 | Beorn                   | `beorn`                   | 1.00 | 1.287% |    78 |
|   23 | Aredhel                 | `aredhel`                 | 0.60 | 1.248% |    80 |
|   24 | Gil-galad               | `gil-galad`               | 0.95 | 1.213% |    82 |
|   25 | Míriel                  | `miriel`                  | 0.55 | 1.183% |    85 |
|   26 | Samwise Gamgee          | `samwise-gamgee`          | 1.00 | 1.178% |    85 |
|   27 | Morgoth                 | `morgoth`                 | 0.90 | 1.141% |    88 |
|   28 | Smaug                   | `smaug`                   | 1.00 | 1.139% |    88 |
|   29 | Maglor                  | `maglor`                  | 0.90 | 1.138% |    88 |
|   30 | Beren                   | `beren`                   | 0.80 | 1.133% |    88 |
|   31 | Mouth of Sauron         | `mouth-of-sauron`         | 0.95 | 1.129% |    89 |
|   32 | Barahir                 | `barahir`                 | 0.70 | 1.102% |    91 |
|   33 | Sauron                  | `sauron`                  | 1.00 | 1.089% |    92 |
|   34 | Erendis                 | `erendis`                 | 0.55 | 1.087% |    92 |
|   35 | Shelob                  | `shelob`                  | 0.70 | 1.019% |    98 |
|   36 | Frodo Baggins           | `frodo`                   | 1.00 | 1.001% |   100 |
|   37 | Curufin                 | `curufin`                 | 0.55 | 0.997% |   100 |
|   38 | Boromir                 | `boromir`                 | 1.00 | 0.987% |   101 |
|   39 | Aulë                    | `aule`                    | 0.70 | 0.967% |   103 |
|   40 | Arwen Undómiel          | `arwen`                   | 1.00 | 0.951% |   105 |
|   41 | Aragorn                 | `aragorn`                 | 1.00 | 0.921% |   109 |
|   42 | Mandos                  | `mandos`                  | 0.70 | 0.919% |   109 |
|   43 | Vána                    | `vana`                    | 0.40 | 0.900% |   111 |
|   44 | Orodreth                | `orodreth`                | 0.50 | 0.887% |   113 |
|   45 | Gimli                   | `gimli`                   | 1.00 | 0.884% |   113 |
|   46 | Tom Bombadil            | `tom-bombadil`            | 0.85 | 0.876% |   114 |
|   47 | Thorin Oakenshield      | `thorin-oakenshield`      | 1.00 | 0.856% |   117 |
|   48 | Nienna                  | `nienna`                  | 0.55 | 0.847% |   118 |
|   49 | Turgon                  | `turgon`                  | 0.80 | 0.844% |   118 |
|   50 | Círdan                  | `cirdan`                  | 0.80 | 0.815% |   123 |
|   51 | Bard the Bowman         | `bard`                    | 1.00 | 0.795% |   126 |
|   52 | Denethor II             | `denethor`                | 0.90 | 0.775% |   129 |
|   53 | Mim                     | `mim`                     | 0.50 | 0.774% |   129 |
|   54 | Thranduil               | `thranduil`               | 0.95 | 0.725% |   138 |
|   55 | Balin                   | `balin`                   | 0.95 | 0.724% |   138 |
|   56 | Finrod Felagund         | `finrod-felagund`         | 0.80 | 0.696% |   144 |
|   57 | Celegorm                | `celegorm`                | 0.55 | 0.693% |   144 |
|   58 | Aldarion                | `aldarion`                | 0.55 | 0.678% |   147 |
|   59 | Beleg Cúthalion         | `beleg-strongbow`         | 0.70 | 0.668% |   150 |
|   60 | Nori                    | `nori`                    | 0.65 | 0.663% |   151 |
|   61 | Idril Celebrindal       | `idril`                   | 0.80 | 0.651% |   153 |
|   62 | Manwë                   | `manwe`                   | 0.70 | 0.649% |   154 |
|   63 | Finwë                   | `finwe`                   | 0.70 | 0.632% |   158 |
|   64 | Elwë Singollo           | `elwe-thingol`            | 1.00 | 0.626% |   160 |
|   65 | Meriadoc Brandybuck     | `merry-brandybuck`        | 1.00 | 0.611% |   164 |
|   66 | Elrond                  | `elrond`                  | 1.00 | 0.599% |   167 |
|   67 | Fingolfin               | `fingolfin`               | 0.80 | 0.594% |   168 |
|   68 | Witch-king of Angmar    | `witch-king`              | 1.00 | 0.586% |   171 |
|   69 | Azog                    | `azog`                    | 0.85 | 0.576% |   174 |
|   70 | Faramir                 | `faramir`                 | 1.00 | 0.554% |   180 |
|   71 | Vairë                   | `vaire`                   | 0.40 | 0.552% |   181 |
|   72 | Peregrin Took           | `pippin-took`             | 1.00 | 0.544% |   184 |
|   73 | Morwen Eledhwen         | `morwen`                  | 0.70 | 0.542% |   185 |
|   74 | Nessa                   | `nessa`                   | 0.40 | 0.495% |   202 |
|   75 | Ossë                    | `osse`                    | 0.40 | 0.495% |   202 |
|   76 | Finarfin                | `finarfin`                | 0.70 | 0.485% |   206 |
|   77 | Caranthir               | `caranthir`               | 0.55 | 0.471% |   212 |
|   78 | Glóin                   | `gloin`                   | 0.95 | 0.466% |   215 |
|   79 | Bolg                    | `bolg`                    | 0.55 | 0.449% |   223 |
|   80 | Carcharoth              | `carcharoth`              | 0.70 | 0.447% |   224 |
|   81 | Thráin II               | `thrain-ii`               | 0.55 | 0.429% |   233 |
|   82 | Amrod                   | `amrod`                   | 0.55 | 0.417% |   240 |
|   83 | Tulkas                  | `tulkas`                  | 0.55 | 0.407% |   246 |
|   84 | Óin                     | `oin`                     | 0.95 | 0.405% |   247 |
|   85 | Bifur                   | `bifur`                   | 0.95 | 0.398% |   251 |
|   86 | Ulmo                    | `ulmo`                    | 0.55 | 0.394% |   253 |
|   87 | Elendil                 | `elendil`                 | 0.95 | 0.389% |   257 |
|   88 | Húrin Thalion           | `hurin-thalion`           | 0.80 | 0.371% |   270 |
|   89 | Rían                    | `rian`                    | 0.55 | 0.357% |   280 |
|   90 | Estë                    | `este`                    | 0.40 | 0.354% |   282 |
|   91 | Túrin Turambar          | `turin-turambar`          | 0.80 | 0.346% |   289 |
|   92 | Arien                   | `arien`                   | 0.50 | 0.336% |   298 |
|   93 | Ori                     | `ori`                     | 0.65 | 0.334% |   299 |
|   94 | Dáin Ironfoot           | `dain-ironfoot`           | 0.95 | 0.329% |   304 |
|   95 | Helm Hammerhand         | `helm-hammerhand`         | 0.55 | 0.324% |   309 |
|   96 | Alatar                  | `alatar`                  | 0.40 | 0.310% |   322 |
|   97 | Uinen                   | `uinen`                   | 0.40 | 0.302% |   331 |
|   98 | Angrod                  | `angrod`                  | 0.55 | 0.299% |   334 |
|   99 | Tar-Ancalimë            | `tar-ancalime`            | 0.40 | 0.298% |   336 |
|  100 | Amras                   | `amras`                   | 0.55 | 0.298% |   336 |
|  101 | Lórien                  | `lorien-vala`             | 0.40 | 0.296% |   338 |
|  102 | Ungoliant               | `ungoliant`               | 0.80 | 0.296% |   338 |
|  103 | Oromë                   | `orome`                   | 0.55 | 0.295% |   340 |
|  104 | Ar-Pharazôn             | `ar-pharazon`             | 0.90 | 0.290% |   345 |
|  105 | Fíli                    | `fili`                    | 0.90 | 0.287% |   348 |
|  106 | Finduilas               | `finduilas`               | 0.70 | 0.286% |   349 |
|  107 | Anárion                 | `anarion`                 | 0.90 | 0.282% |   354 |
|  108 | Finduilas               | `finduilas-gondor`        | 0.55 | 0.281% |   356 |
|  109 | Lotho Sackville-Baggins | `lotho-sackville-baggins` | 0.55 | 0.278% |   360 |
|  110 | Durin I                 | `durin-i`                 | 0.70 | 0.267% |   375 |
|  111 | Nerdanel                | `nerdanel`                | 0.55 | 0.266% |   375 |
|  112 | Durin's Bane            | `durins-bane`             | 1.00 | 0.253% |   395 |
|  113 | Glorfindel              | `glorfindel`              | 0.90 | 0.247% |   405 |
|  114 | Haldir                  | `haldir`                  | 0.95 | 0.244% |   411 |
|  115 | Eärendil                | `earendil`                | 0.85 | 0.240% |   416 |
|  116 | Bombur                  | `bombur`                  | 0.60 | 0.235% |   425 |
|  117 | Dori                    | `dori`                    | 0.95 | 0.225% |   445 |
|  118 | Aegnor                  | `aegnor`                  | 0.55 | 0.222% |   451 |
|  119 | Dwalin                  | `dwalin`                  | 0.95 | 0.221% |   452 |
|  120 | Castamir                | `castamir`                | 0.40 | 0.214% |   468 |
|  121 | Elros Tar-Minyatur      | `elros`                   | 0.70 | 0.206% |   485 |
|  122 | Kíli                    | `kili`                    | 0.95 | 0.203% |   491 |
|  123 | Elwing                  | `elwing`                  | 0.80 | 0.187% |   535 |
|  124 | Shagrat                 | `shagrat`                 | 0.55 | 0.181% |   551 |
|  125 | Imrahil                 | `imrahil`                 | 0.84 | 0.178% |   563 |
|  126 | Thuringwethil           | `thuringwethil`           | 0.40 | 0.175% |   571 |
|  127 | Glaurung                | `glaurung`                | 0.70 | 0.173% |   576 |
|  128 | Théoden                 | `theoden`                 | 1.00 | 0.169% |   593 |
|  129 | Maedhros                | `maedhros`                | 0.80 | 0.160% |   627 |
|  130 | Mablung                 | `mablung`                 | 0.70 | 0.159% |   629 |
|  131 | Pallando                | `pallando`                | 0.40 | 0.150% |   664 |
|  132 | Amandil                 | `amandil`                 | 0.50 | 0.148% |   676 |
|  133 | Elladan                 | `elladan`                 | 0.84 | 0.148% |   676 |
|  134 | Dior                    | `dior`                    | 0.70 | 0.143% |   699 |
|  135 | Fingon                  | `fingon`                  | 0.70 | 0.139% |   719 |
|  136 | Bofur                   | `bofur`                   | 0.65 | 0.119% |   840 |
|  137 | Elrohir                 | `elrohir`                 | 0.84 | 0.111% |   901 |
|  138 | Ilmarë                  | `ilmare`                  | 0.40 | 0.105% |   952 |
|  139 | Huan                    | `huan`                    | 0.75 | 0.100% |  1000 |
|  140 | Salmar                  | `salmar`                  | 0.40 | 0.093% |  1075 |
|  141 | Eönwë                   | `eonwe`                   | 0.40 | 0.084% |  1198 |
|  142 | Tuor                    | `tuor`                    | 0.80 | 0.078% |  1282 |
|  143 | Tilion                  | `tilion`                  | 0.50 | 0.073% |  1361 |
|  144 | Gwindor                 | `gwindor`                 | 0.70 | 0.068% |  1471 |
|  145 | Gothmog                 | `gothmog`                 | 0.70 | 0.060% |  1667 |
|  146 | Cirion                  | `cirion`                  | 0.60 | 0.059% |  1709 |
|  147 | Galdor of the Havens    | `galdor-of-havens`        | 0.55 | 0.045% |  2198 |
|  148 | Eorl the Young          | `eorl`                    | 0.55 | 0.024% |  4255 |
|  149 | Khamul                  | `khamul`                  | 0.55 | 0.022% |  4444 |
|  150 | Galdor                  | `galdor`                  | 0.55 | 0.022% |  4545 |
|  151 | Bëor                    | `beor`                    | 0.55 | 0.017% |  5714 |
|  152 | Ecthelion               | `ecthelion`               | 0.70 | 0.015% |  6667 |
|  153 | Hador                   | `hador`                   | 0.70 | 0.006% | 18182 |
|  154 | Silmariën               | `silmarien`               | 0.55 | 0.005% | 22222 |
|  155 | Huor                    | `huor`                    | 0.70 | 0.002% | 66667 |

Top: Éowyn 2.683%
Bottom: Huor 0.002%
Characters at 0%: 0
Below 0.1%: 16
Below 0.25%: 43
Below 0.5%: 82
Top 10 share: 20.1%
Top 20 share: 34.8%
Entropy: 6.777 bits
Effective cast: 109.7
Familiarity margin: 0.02
Average similarity loss from best match: 0.004

## Reading the table

- These are shares over synthetic answer patterns, not a claim about which characters real users resemble or prefer. The uniform sampler gives unusual and central profiles equal weight; people do not answer uniformly.
- No character is structurally unreachable in this run: there are no identical-vector groups among matchable characters (the dataset test enforces this), so every character wins at least some synthetic profiles. The exact-profile test confirms 147 of 155 characters win when the answers reproduce their own vector (familiarity selection included).
- The familiarity cap improves some well-known matches, but cannot make every famous character common without letting fame override a meaningful personality-score gap. Changing that responsibly would require evidence about actual responses or reviewing the character/question vectors, not simply widening the cap.
- The average similarity loss from the raw top match is 0.004, below the 0.02 maximum. The primary is deterministic; identical answers always return the same character.

Reproduce with (the table above used 200,000 runs; `scripts/odds.ts` defaults to 100,000):

```bash
npm run odds -- 200000
npm test
```
