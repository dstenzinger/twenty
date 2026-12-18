import { useMemo } from 'react';
import { CoreObjectNameSingular } from 'twenty-shared/types';

import { useObjectMetadataItem } from '@/object-metadata/hooks/useObjectMetadataItem';
import { objectMetadataItemsSelector } from '@/object-metadata/states/objectMetadataItemsSelector';
import { generateDepthRecordGqlFieldsFromObject } from '@/object-record/graphql/record-gql-fields/utils/generateDepthRecordGqlFieldsFromObject';
import { useFindManyRecords } from '@/object-record/hooks/useFindManyRecords';
import {
  type NoteWithActors,
  toNoteListItem,
} from '@/leedon/notes-split-view/utils/toNoteListItem';
import { useAtomStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomStateValue';

const NOTES_LIST_LIMIT = 100;

export const useNotesList = () => {
  const objectMetadataItems = useAtomStateValue(objectMetadataItemsSelector);

  const { objectMetadataItem: noteObjectMetadataItem } = useObjectMetadataItem({
    objectNameSingular: CoreObjectNameSingular.Note,
  });

  const recordGqlFields = useMemo(
    () =>
      generateDepthRecordGqlFieldsFromObject({
        objectMetadataItems,
        objectMetadataItem: noteObjectMetadataItem,
        depth: 0,
      }),
    [objectMetadataItems, noteObjectMetadataItem],
  );

  const { records, loading, totalCount, fetchMoreRecords, hasNextPage } =
    useFindManyRecords<NoteWithActors>({
      objectNameSingular: CoreObjectNameSingular.Note,
      orderBy: [{ updatedAt: 'DescNullsLast' }],
      recordGqlFields,
      limit: NOTES_LIST_LIMIT,
    });

  const notes = useMemo(() => records.map(toNoteListItem), [records]);

  return {
    notes,
    loading,
    totalCount: totalCount ?? notes.length,
    fetchMoreNotes: fetchMoreRecords,
    hasNextPage,
  };
};
