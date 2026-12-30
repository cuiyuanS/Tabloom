# Chrome Web Store Promotional Assets

The store asset pipeline generates five final English images:

- `01-command-center.png` (`1280x800`)
- `02-tabs-and-highlights.png` (`1280x800`)
- `03-complete-workflow.png` (`1280x800`)
- `04-small-promo-tile-440x280.png` (`440x280`)
- `05-marquee-promo-tile-1400x560.png` (`1400x560`)

The final images in this directory are rendered from the editable local HTML compositions and real production extension captures. Regenerate all five with `npm run store:capture` followed by `npm run store:render` (or `npm run store:assets`).
