# Fork changes

Upstream (twentyhq/twenty) files this fork edits. Keep this list current so upstream merges stay easy.
Fork-only code lives in `packages/twenty-front/src/modules/leedon/` and is not listed here.

## Record index metrics strip

- `packages/twenty-front/src/modules/object-record/record-index/components/RecordIndexContainer.tsx`: renders `<RecordIndexMetricsStrip />` after `<RecordIndexFiltersToContextStoreEffect />` (one import, one line).

## Tasks and Notes index: split view and open tasks panel

- `packages/twenty-front/src/modules/object-record/record-index/components/RecordIndexContainerGater.tsx`: on the Tasks and Notes indexes (main surface, not on phones; see `leedon/index-layout/hooks/useRecordIndexLayout.ts`) renders `<IndexLayoutSecondaryBar />` with a Split / Table toggle around the view bar, and either `<TasksSplitView />` / `<NotesSplitView />` or the usual `<RecordIndexContainer />` (plus `<OpenTasksPanel />` on Tasks).
- `packages/twenty-front/src/modules/activities/tasks/components/OpenTasksPanel.tsx`, `OpenTaskRow.tsx` and `hooks/useOpenTasks.ts` are fork-only files; the list UI lives in `leedon/tasks-split-view/components/OpenTasksList.tsx`.
