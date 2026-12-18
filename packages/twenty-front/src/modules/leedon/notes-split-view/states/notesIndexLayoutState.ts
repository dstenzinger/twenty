import { INDEX_LAYOUT } from '@/leedon/index-layout/constants/IndexLayout';
import { type IndexLayout } from '@/leedon/index-layout/types/IndexLayout';
import { createAtomState } from '@/ui/utilities/state/jotai/utils/createAtomState';

export const notesIndexLayoutState = createAtomState<IndexLayout>({
  key: 'notesIndexLayoutState',
  defaultValue: INDEX_LAYOUT.SPLIT,
  useLocalStorage: true,
  localStorageOptions: { getOnInit: true },
  validateInitFn: (layout) => Object.values(INDEX_LAYOUT).includes(layout),
});
