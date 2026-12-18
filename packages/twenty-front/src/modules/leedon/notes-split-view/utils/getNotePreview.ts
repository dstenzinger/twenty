import { isNonEmptyString } from '@sniptt/guards';

import { type Note } from '@/activities/types/Note';
import { getActivityPreview } from '@/activities/utils/getActivityPreview';

// Notes written through the API can carry markdown only
export const getNotePreview = (note: Pick<Note, 'bodyV2'>) => {
  const blocknotePreview = getActivityPreview(note.bodyV2?.blocknote ?? null);

  return isNonEmptyString(blocknotePreview)
    ? blocknotePreview
    : (note.bodyV2?.markdown ?? '').trim();
};
