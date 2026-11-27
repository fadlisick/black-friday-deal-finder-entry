# Friday Radar — Real Black Friday Deal Finder

[![Black Friday Deal Finder](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![Rank](https://make.fun/badge/black-friday-deal-finder-01/fadlisick/black-friday-deal-finder-entry/rank.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![Reward](https://make.fun/badge/black-friday-deal-finder-01/fadlisick/black-friday-deal-finder-entry/reward.svg)](https://make.fun/c/black-friday-deal-finder-01)

Friday Radar is a static Black Friday deal finder for the [make.fun Black Friday deal finder competition](https://make.fun/c/black-friday-deal-finder-01). It lists 45 real Black Friday deals checked on Friday 27 November 2026 across 7 stores (Amazon, Best Buy, Walmart, Target, Home Depot, Samsung, Google Store) and 11 categories.

Every deal card shows the product, the store, the sale price, the usual price, the discount, a store link, the time its price was checked, and the source that showed the price — plus an honest verdict on whether the cut is really a deal. Search filters live, and filters by category, store and discount band all work. A detail page for each deal lives at `#/deal/<id>`.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored `buildDossier` from `vendor/makefun-frontend.ts`. Two runs write byte-identical output.

## License

MIT — see [LICENSE](LICENSE).
