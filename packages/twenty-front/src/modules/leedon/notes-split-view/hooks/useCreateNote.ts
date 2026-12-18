import { useCallback } from 'react';
import { CoreObjectNameSingular } from 'twenty-shared/types';

import { type Note } from '@/activities/types/Note';
import { useCreateOneRecord } from '@/object-record/hooks/useCreateOneRecord';

export const useCreateNote = () => {
  const { createOneRecord: createNoteRecord } = useCreateOneRecord<
    Note & { position: 'first' | 'last' }
  >({
    objectNameSingular: CoreObjectNameSingular.Note,
    shouldMatchRootQueryFilter: true,
  });

  const createNote = useCallback(
    () => createNoteRecord({ title: '', position: 'first' }),
    [createNoteRecord],
  );

  return { createNote };
};
