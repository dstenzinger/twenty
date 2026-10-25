# Fork changes

Upstream (twentyhq/twenty) files this fork edits. Keep this list current so upstream merges stay easy.
Fork-only code lives in `packages/twenty-front/src/modules/leedon/` and is not listed here.

## Record index metrics strip

- `packages/twenty-front/src/modules/object-record/record-index/components/RecordIndexContainer.tsx`: renders `<RecordIndexMetricsStrip />` after `<RecordIndexFiltersToContextStoreEffect />` (one import, one line).
