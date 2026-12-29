# Store Finder

**[Try it live](https://shahaltp.github.io/store-finder/)**

Enter an Indian pincode or town and see the nearest stores, with phone, WhatsApp and map links. No API key, no server. The search runs in the browser, so a visitor's location is never sent anywhere.

It is set up for [SWA Diamonds](https://swadiamonds.com): 25 showrooms in India and the UAE, and 302 partner jewellers.

## Put it online

1. Open **Settings > Pages** and set **Source** to **GitHub Actions**.
2. Open **Actions** and run **Publish**.

## Change the stores

Edit `site/stores.json`. Each store looks like this:

```json
{"name": "LuLu Mall Kochi", "kind": "showroom", "address": "Edappally, Ernakulam - 682024", "hours": "10 am to 10 pm", "phone": "+919037944762", "lat": 10.031, "lon": 76.301}
```

- `kind` is `showroom` or `partner`.
- `hours`, `phone` and `tag` can be left out.
- Run `npm test` afterwards. It checks every store and a set of known searches.

To use it for another business, replace `site/stores.json` and the wording in `site/index.html`, and change the searches in `test/`.

## Limits

- Distances are straight lines, not driving distances.
- Most partner shops are placed at the centre of their pincode or town, so a distance can be a few kilometres out.
- "Use my location" needs an https address. It works on GitHub Pages.

## Data

- Pincodes: All India Pincode Directory, Department of Posts, Government of India, from [data.gov.in](https://www.data.gov.in), under GODL-India. Taken from the cleaned copy in [@devzoy/indian-pincode-geo](https://www.npmjs.com/package/@devzoy/indian-pincode-geo), with outliers removed and some towns corrected.
- Gaps and town names: [GeoNames](https://www.geonames.org), CC BY 4.0.
- Stores: the store page on swadiamonds.com, 29 December 2026.

## Licence

The code is MIT. The data keeps the licences above. Store names and details belong to their owners.
