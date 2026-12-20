# Match odds

Primary-match share over 200,000 uniformly generated answer patterns, using the production hybrid metric and deterministic familiarity selector (`FAMILIARITY_MATCH_MARGIN = 0.02`). This is a repeatable stress test, **not an estimate of real-user results**: no real response data is collected or modeled.

The similarity ranking does not use fame. The primary is the highest-fame character within 0.02 of the top match in the selected pool, so the chosen result can lose at most two percentage points of normalized similarity, except for the all-neutral everyman pool. No draw or random selection is used.

Runs: 200,000 uniform answer sets

| Rank | Character               | Slug                      | Fame |  Share |  1 in |
| ---: | ----------------------- | ------------------------- | ---: | -----: | ----: |
|    1 | Éowyn                   | `eowyn`                   | 0.90 | 3.077% |    32 |
|    2 | Gollum                  | `gollum`                  | 0.80 | 2.145% |    47 |
|    3 | Bilbo Baggins           | `bilbo-baggins`           | 0.90 | 2.142% |    47 |
|    4 | Gandalf                 | `gandalf`                 | 1.00 | 2.010% |    50 |
|    5 | Galadriel               | `galadriel`               | 0.80 | 1.972% |    51 |
|    6 | Lúthien Tinúviel        | `luthien`                 | 0.90 | 1.908% |    52 |
|    7 | Radagast                | `radagast`                | 0.75 | 1.876% |    53 |
|    8 | Morgoth                 | `morgoth`                 | 1.00 | 1.807% |    55 |
|    9 | Saruman                 | `saruman`                 | 0.95 | 1.757% |    57 |
|   10 | Maeglin                 | `maeglin`                 | 0.70 | 1.750% |    57 |
|   11 | Fëanor                  | `feanor`                  | 1.00 | 1.705% |    59 |
|   12 | Treebeard               | `treebeard`               | 1.00 | 1.651% |    61 |
|   13 | Gríma Wormtongue        | `grima-wormtongue`        | 0.50 | 1.633% |    61 |
|   14 | Celebrimbor             | `celebrimbor`             | 0.90 | 1.609% |    62 |
|   15 | Yavanna                 | `yavanna`                 | 0.70 | 1.581% |    63 |
|   16 | Varda                   | `varda`                   | 0.70 | 1.576% |    63 |
|   17 | Melian                  | `melian`                  | 0.90 | 1.502% |    67 |
|   18 | Celeborn                | `celeborn`                | 0.95 | 1.469% |    68 |
|   19 | Isildur                 | `isildur`                 | 0.95 | 1.456% |    69 |
|   20 | Legolas Greenleaf       | `legolas`                 | 1.00 | 1.444% |    69 |
|   21 | Éomer                   | `eomer`                   | 1.00 | 1.438% |    70 |
|   22 | Nienor Níniel           | `nienor`                  | 0.75 | 1.299% |    77 |
|   23 | Beorn                   | `beorn`                   | 1.00 | 1.285% |    78 |
|   24 | Aredhel                 | `aredhel`                 | 0.65 | 1.248% |    80 |
|   25 | Gil-galad               | `gil-galad`               | 0.95 | 1.204% |    83 |
|   26 | Míriel                  | `miriel`                  | 0.55 | 1.183% |    85 |
|   27 | Samwise Gamgee          | `samwise-gamgee`          | 1.00 | 1.177% |    85 |
|   28 | Mouth of Sauron         | `mouth-of-sauron`         | 0.95 | 1.107% |    90 |
|   29 | Beren                   | `beren`                   | 0.80 | 1.099% |    91 |
|   30 | Barahir                 | `barahir`                 | 0.70 | 1.099% |    91 |
|   31 | Maglor                  | `maglor`                  | 0.90 | 1.093% |    91 |
|   32 | Erendis                 | `erendis`                 | 0.55 | 1.087% |    92 |
|   33 | Smaug                   | `smaug`                   | 1.00 | 1.083% |    92 |
|   34 | Aulë                    | `aule`                    | 0.70 | 1.073% |    93 |
|   35 | Shelob                  | `shelob`                  | 0.70 | 1.022% |    98 |
|   36 | Curufin                 | `curufin`                 | 0.55 | 0.997% |   100 |
|   37 | Frodo Baggins           | `frodo`                   | 1.00 | 0.997% |   100 |
|   38 | Boromir                 | `boromir`                 | 1.00 | 0.967% |   103 |
|   39 | Arwen Undómiel          | `arwen`                   | 1.00 | 0.951% |   105 |
|   40 | Aragorn                 | `aragorn`                 | 1.00 | 0.920% |   109 |
|   41 | Orodreth                | `orodreth`                | 0.50 | 0.912% |   110 |
|   42 | Mandos                  | `mandos`                  | 0.70 | 0.902% |   111 |
|   43 | Vána                    | `vana`                    | 0.40 | 0.895% |   112 |
|   44 | Gimli                   | `gimli`                   | 1.00 | 0.874% |   114 |
|   45 | Nienna                  | `nienna`                  | 0.55 | 0.847% |   118 |
|   46 | Tom Bombadil            | `tom-bombadil`            | 0.85 | 0.831% |   120 |
|   47 | Turgon                  | `turgon`                  | 0.80 | 0.823% |   122 |
|   48 | Bard the Bowman         | `bard`                    | 1.00 | 0.795% |   126 |
|   49 | Círdan                  | `cirdan`                  | 0.80 | 0.776% |   129 |
|   50 | Thorin Oakenshield      | `thorin-oakenshield`      | 1.00 | 0.711% |   141 |
|   51 | Balin                   | `balin`                   | 0.95 | 0.710% |   141 |
|   52 | Denethor II             | `denethor`                | 0.90 | 0.701% |   143 |
|   53 | Celegorm                | `celegorm`                | 0.55 | 0.693% |   144 |
|   54 | Thranduil               | `thranduil`               | 0.95 | 0.693% |   144 |
|   55 | Aldarion                | `aldarion`                | 0.55 | 0.678% |   147 |
|   56 | Beleg Cúthalion         | `beleg-strongbow`         | 0.70 | 0.662% |   151 |
|   57 | Finrod Felagund         | `finrod-felagund`         | 0.80 | 0.657% |   152 |
|   58 | Mim                     | `mim`                     | 0.50 | 0.645% |   155 |
|   59 | Finwë                   | `finwe`                   | 0.70 | 0.630% |   159 |
|   60 | Nori                    | `nori`                    | 0.65 | 0.622% |   161 |
|   61 | Idril Celebrindal       | `idril`                   | 0.80 | 0.617% |   162 |
|   62 | Meriadoc Brandybuck     | `merry-brandybuck`        | 1.00 | 0.611% |   164 |
|   63 | Elwë Singollo           | `elwe-thingol`            | 1.00 | 0.601% |   166 |
|   64 | Elrond                  | `elrond`                  | 1.00 | 0.597% |   168 |
|   65 | Fingolfin               | `fingolfin`               | 0.80 | 0.591% |   169 |
|   66 | Witch-king of Angmar    | `witch-king`              | 1.00 | 0.572% |   175 |
|   67 | Sauron                  | `sauron`                  | 1.00 | 0.571% |   175 |
|   68 | Manwë                   | `manwe`                   | 0.70 | 0.565% |   177 |
|   69 | Vairë                   | `vaire`                   | 0.40 | 0.554% |   181 |
|   70 | Faramir                 | `faramir`                 | 1.00 | 0.552% |   181 |
|   71 | Peregrin Took           | `pippin-took`             | 1.00 | 0.543% |   184 |
|   72 | Morwen Eledhwen         | `morwen`                  | 0.70 | 0.539% |   186 |
|   73 | Ossë                    | `osse`                    | 0.40 | 0.490% |   204 |
|   74 | Nessa                   | `nessa`                   | 0.40 | 0.487% |   205 |
|   75 | Caranthir               | `caranthir`               | 0.55 | 0.471% |   212 |
|   76 | Finarfin                | `finarfin`                | 0.70 | 0.464% |   216 |
|   77 | Glóin                   | `gloin`                   | 0.95 | 0.451% |   222 |
|   78 | Bolg                    | `bolg`                    | 0.55 | 0.449% |   223 |
|   79 | Carcharoth              | `carcharoth`              | 0.70 | 0.449% |   223 |
|   80 | Azog                    | `azog`                    | 0.85 | 0.436% |   229 |
|   81 | Thráin II               | `thrain-ii`               | 0.55 | 0.429% |   233 |
|   82 | Amrod                   | `amrod`                   | 0.55 | 0.417% |   240 |
|   83 | Bofur                   | `bofur`                   | 0.95 | 0.415% |   241 |
|   84 | Tulkas                  | `tulkas`                  | 0.55 | 0.407% |   246 |
|   85 | Óin                     | `oin`                     | 0.95 | 0.398% |   251 |
|   86 | Ulmo                    | `ulmo`                    | 0.55 | 0.394% |   253 |
|   87 | Elendil                 | `elendil`                 | 0.95 | 0.388% |   258 |
|   88 | Bifur                   | `bifur`                   | 0.95 | 0.374% |   267 |
|   89 | Húrin Thalion           | `hurin-thalion`           | 0.80 | 0.366% |   273 |
|   90 | Estë                    | `este`                    | 0.40 | 0.365% |   274 |
|   91 | Rían                    | `rian`                    | 0.55 | 0.357% |   280 |
|   92 | Ori                     | `ori`                     | 0.65 | 0.332% |   301 |
|   93 | Dáin Ironfoot           | `dain-ironfoot`           | 0.95 | 0.326% |   307 |
|   94 | Helm Hammerhand         | `helm-hammerhand`         | 0.55 | 0.324% |   309 |
|   95 | Alatar                  | `alatar`                  | 0.40 | 0.310% |   322 |
|   96 | Uinen                   | `uinen`                   | 0.40 | 0.303% |   329 |
|   97 | Angrod                  | `angrod`                  | 0.55 | 0.299% |   334 |
|   98 | Tar-Ancalimë            | `tar-ancalime`            | 0.40 | 0.298% |   336 |
|   99 | Amras                   | `amras`                   | 0.55 | 0.298% |   336 |
|  100 | Lórien                  | `lorien-vala`             | 0.40 | 0.295% |   339 |
|  101 | Oromë                   | `orome`                   | 0.55 | 0.295% |   340 |
|  102 | Arien                   | `arien`                   | 0.40 | 0.291% |   344 |
|  103 | Túrin Turambar          | `turin-turambar`          | 0.80 | 0.287% |   348 |
|  104 | Finduilas               | `finduilas`               | 0.70 | 0.286% |   349 |
|  105 | Fíli                    | `fili`                    | 0.90 | 0.283% |   353 |
|  106 | Anárion                 | `anarion`                 | 0.90 | 0.282% |   355 |
|  107 | Finduilas               | `finduilas-gondor`        | 0.55 | 0.281% |   356 |
|  108 | Durin I                 | `durin-i`                 | 0.70 | 0.281% |   357 |
|  109 | Lotho Sackville-Baggins | `lotho-sackville-baggins` | 0.55 | 0.278% |   360 |
|  110 | Nerdanel                | `nerdanel`                | 0.55 | 0.266% |   375 |
|  111 | Ungoliant               | `ungoliant`               | 0.80 | 0.266% |   375 |
|  112 | Ar-Pharazôn             | `ar-pharazon`             | 0.90 | 0.256% |   391 |
|  113 | Glorfindel              | `glorfindel`              | 0.90 | 0.247% |   405 |
|  114 | Haldir                  | `haldir`                  | 0.95 | 0.244% |   411 |
|  115 | Eärendil                | `earendil`                | 0.85 | 0.238% |   420 |
|  116 | Bombur                  | `bombur`                  | 0.60 | 0.235% |   425 |
|  117 | Durin's Bane            | `durins-bane`             | 1.00 | 0.227% |   442 |
|  118 | Aegnor                  | `aegnor`                  | 0.55 | 0.222% |   451 |
|  119 | Dwalin                  | `dwalin`                  | 0.95 | 0.221% |   454 |
|  120 | Castamir                | `castamir`                | 0.40 | 0.214% |   468 |
|  121 | Dori                    | `dori`                    | 0.95 | 0.212% |   472 |
|  122 | Elros Tar-Minyatur      | `elros`                   | 0.70 | 0.200% |   499 |
|  123 | Kíli                    | `kili`                    | 0.95 | 0.194% |   514 |
|  124 | Elwing                  | `elwing`                  | 0.80 | 0.186% |   536 |
|  125 | Shagrat                 | `shagrat`                 | 0.55 | 0.181% |   551 |
|  126 | Imrahil                 | `imrahil`                 | 0.84 | 0.177% |   565 |
|  127 | Théoden                 | `theoden`                 | 1.00 | 0.168% |   595 |
|  128 | Glaurung                | `glaurung`                | 0.70 | 0.166% |   604 |
|  129 | Mablung                 | `mablung`                 | 0.70 | 0.161% |   623 |
|  130 | Maedhros                | `maedhros`                | 0.80 | 0.160% |   627 |
|  131 | Thuringwethil           | `thuringwethil`           | 0.40 | 0.154% |   647 |
|  132 | Pallando                | `pallando`                | 0.40 | 0.150% |   664 |
|  133 | Amandil                 | `amandil`                 | 0.50 | 0.148% |   676 |
|  134 | Elladan                 | `elladan`                 | 0.84 | 0.148% |   676 |
|  135 | Dior                    | `dior`                    | 0.70 | 0.142% |   707 |
|  136 | Fingon                  | `fingon`                  | 0.70 | 0.136% |   738 |
|  137 | Elrohir                 | `elrohir`                 | 0.84 | 0.111% |   901 |
|  138 | Ilmarë                  | `ilmare`                  | 0.40 | 0.108% |   922 |
|  139 | Huan                    | `huan`                    | 0.75 | 0.100% |  1000 |
|  140 | Salmar                  | `salmar`                  | 0.40 | 0.093% |  1075 |
|  141 | Eönwë                   | `eonwe`                   | 0.40 | 0.084% |  1198 |
|  142 | Tuor                    | `tuor`                    | 0.80 | 0.078% |  1282 |
|  143 | Gwindor                 | `gwindor`                 | 0.70 | 0.068% |  1471 |
|  144 | Gothmog                 | `gothmog`                 | 0.70 | 0.059% |  1695 |
|  145 | Cirion                  | `cirion`                  | 0.60 | 0.059% |  1709 |
|  146 | Galdor of the Havens    | `galdor-of-havens`        | 0.55 | 0.045% |  2198 |
|  147 | Tilion                  | `tilion`                  | 0.40 | 0.036% |  2778 |
|  148 | Eorl the Young          | `eorl`                    | 0.55 | 0.024% |  4255 |
|  149 | Khamul                  | `khamul`                  | 0.55 | 0.022% |  4444 |
|  150 | Galdor                  | `galdor`                  | 0.55 | 0.022% |  4545 |
|  151 | Bëor                    | `beor`                    | 0.55 | 0.017% |  5714 |
|  152 | Ecthelion               | `ecthelion`               | 0.70 | 0.015% |  6667 |
|  153 | Hador                   | `hador`                   | 0.70 | 0.006% | 18182 |
|  154 | Silmariën               | `silmarien`               | 0.55 | 0.005% | 22222 |
|  155 | Huor                    | `huor`                    | 0.70 | 0.002% | 66667 |

Top: Éowyn 3.077%
Bottom: Huor 0.002%
Characters at 0%: 0
Below 0.1%: 16
Below 0.25%: 43
Below 0.5%: 83
Top 10 share: 20.4%
Top 20 share: 36.1%
Entropy: 6.758 bits
Effective cast: 108.2
Familiarity margin: 0.02
Average similarity loss from best match: 0.004

## Reading the table

- These are shares over synthetic answer patterns, not a claim about which characters real users resemble or prefer. The uniform sampler gives unusual and central profiles equal weight; people do not answer uniformly.
- No character is structurally unreachable in this run: there are no identical-vector groups among matchable characters (the dataset test enforces this), so every character wins at least some synthetic profiles. The exact-profile test confirms 149 of 155 characters win when the answers reproduce their own vector (familiarity selection included).
- The familiarity cap improves some well-known matches, but cannot make every famous character common without letting fame override a meaningful personality-score gap. Changing that responsibly would require evidence about actual responses or reviewing the character/question vectors, not simply widening the cap.
- The average similarity loss from the raw top match is 0.004, below the 0.02 maximum. The primary is deterministic; identical answers always return the same character.

Reproduce with (the table above used 200,000 runs; `scripts/odds.ts` defaults to 100,000):

```bash
npm run odds -- 200000
npm test
```
