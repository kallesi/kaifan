# kaifan
## Kaifan 開飯

Bilingual TypeScript meal planner for Dutch supermarkets. Run `npm ci && npm run build` on Node 24, then serve the project root over HTTPS or localhost. Set GitHub Pages to main and / (root). Increment the cache version in sw.js for every release.

Meals, language and shopping progress stay on this device. The shopping cart compares whole packs from Lidl (also used for ALDI), Jumbo, Dirk, Albert Heijn and Amazing Oriental. The recipe cards estimate ingredient usage at Lidl unless an individual store is selected. Travel costs, basic pantry seasonings and cooking oil are excluded. The app does not place orders.

### Price data

The static JSON endpoint at `./prices.json` contains English and Dutch labels, suggested section, unit, then Lidl, Jumbo, Dirk, Albert Heijn and optional Amazing Oriental packs. Each pack contains usable quantity in recipe units, euro price and name. Sourced packs also have a product ID or webshop URL and label size. Packs without an ID are editorial estimates.

The combined Lidl/ALDI option uses Lidl data from [Checkjebon](https://github.com/supermarkt/checkjebon). ALDI prices may vary. Refresh supermarket matches from Cart → Price details, or run `npm run prices` on Node 24 to prepare a new snapshot. [Amazing Oriental](https://www.orientalwebshop.nl/nl/) products are saved separately in the last field of each row. Review their linked listings manually. Toko + mix uses those products first and the cheapest supermarket offer for each remaining item. Best mix compares all available stores. Recipe costs for Toko use Lidl for missing ingredients. Review changes, bump the cache version and publish.

Unmatched products keep their prior values. Check shelf labels for current pricing and ingredients. Recipe images are generated illustrations. Nutrition and timing are estimates.

### Store artwork

Button logos are from the respective retailers’ websites and belong to their owners.
- [lidl.svg](https://www.lidl.nl/cdn/assets/logos/1.0.1/lidl-logo-shop-cdn.svg)
- [aldi.svg](https://www.aldi.nl/assets/organization-logo.svg)
- [jumbo.png](https://www.jumbo.com/apple-touch-icon.png?v=3)
- [ah.png](https://static.ah.nl/ah-static/favicon/favicon-192x192.png)
- [dirk.ico](https://www.dirk.nl/favicon.ico)
- [toko.svg](https://www.orientalwebshop.nl/static/version1797516494/frontend/OrientalGroup/b2c/nl_NL/images/logo-mobile.svg)
