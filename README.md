# kaifan
## Kaifan 開飯

Bilingual TypeScript meal planner for Dutch supermarkets. Run `npm ci && npm run build` on Node 24, then serve the project root over HTTPS or localhost. Set GitHub Pages to main and / (root). Increment the cache version in sw.js for every release.

Meals, language and shopping progress stay on this device. The shopping cart compares whole packs from ALDI NL, Lidl, Jumbo, Dirk and Albert Heijn. The recipe cards estimate ingredient usage at ALDI unless an individual store is selected. Travel costs, basic pantry seasonings and cooking oil are excluded. The app does not place orders.

### Price data

The static JSON endpoint at `./prices.json` contains English and Dutch labels, suggested section, unit, packs for ALDI, Lidl, Jumbo, Dirk and Albert Heijn in that order. Each pack contains usable quantity in recipe units, euro price and name. Sourced packs also have product ID, label size and optionally ALDI category. Packs without an ID are editorial estimates. Dutch data comes from [ALDI NL](https://www.aldi.nl/producten.html) and [Checkjebon](https://github.com/supermarkt/checkjebon). Refresh matched Checkjebon packs from Cart → Price details. Run `npm run prices` for a new build snapshot from both sources, review changes, bump the cache version and publish. Unmatched products keep their prior values. Check shelf labels for current pricing and ingredients. Recipe images are generated illustrations. Nutrition and timing are estimates.
