import { isNonEmptyString } from '@sniptt/guards';
import { t } from '@lingui/core/macro';
import { useCallback, useMemo } from 'react';
import { CoreObjectNameSingular } from 'twenty-shared/types';
import { isDefined } from 'twenty-shared/utils';

import { type Task } from '@/activities/types/Task';
import { useObjectMetadataItems } from '@/object-metadata/hooks/useObjectMetadataItems';
import { useCreateManyRecords } from '@/object-record/hooks/useCreateManyRecords';
import { useCreateOneRecord } from '@/object-record/hooks/useCreateOneRecord';
import { useObjectMorphJunctionConfigOrThrow } from '@/object-record/record-field/ui/hooks/useObjectMorphJunctionConfigOrThrow';
import { findTargetFieldInfo } from '@/object-record/record-field/ui/utils/junction/findTargetFieldInfo';
import { getJunctionRecordsFromRecord } from '@/object-record/record-field/ui/utils/junction/getJunctionRecordsFromRecord';
import { type ObjectRecord } from '@/object-record/types/ObjectRecord';

type FollowUpSourceTask = ObjectRecord &
  Partial<Pick<Task, 'title' | 'assigneeId'>>;

export const useCreateFollowUpTask = () => {
  const { objectMetadataItems } = useObjectMetadataItems();

  const { junctionObjectMetadata, junctionField, sourceJoinColumnName } =
    useObjectMorphJunctionConfigOrThrow({
      objectNameSingular: CoreObjectNameSingular.Task,
    });

  const { createOneRecord: createTask } = useCreateOneRecord<
    Task & { position: 'first' | 'last' }
  >({
    objectNameSingular: CoreObjectNameSingular.Task,
    shouldMatchRootQueryFilter: true,
  });

  const { createManyRecords: createTaskTargets } = useCreateManyRecords({
    objectNameSingular: junctionObjectMetadata.nameSingular,
    shouldMatchRootQueryFilter: true,
  });

  // Every column a task link can point through (company, person, target, ...)
  const targetJoinColumnNames = useMemo(
    () =>
      objectMetadataItems
        .map(
          (objectMetadataItem) =>
            findTargetFieldInfo(
              junctionObjectMetadata.fields,
              objectMetadataItem.id,
              objectMetadataItems,
            )?.joinColumnName,
        )
        .filter(isDefined)
        .filter((joinColumnName) => joinColumnName !== sourceJoinColumnName),
    [junctionObjectMetadata.fields, objectMetadataItems, sourceJoinColumnName],
  );

  const createFollowUpTask = useCallback(
    async (sourceTask: FollowUpSourceTask) => {
      const sourceTitle = sourceTask.title?.trim() ?? '';

      const followUpTask = await createTask({
        title: isNonEmptyString(sourceTitle)
          ? t`Follow up: ${sourceTitle}`
          : t`Follow up`,
        assigneeId: sourceTask.assigneeId ?? null,
        status: 'TODO',
        position: 'last',
      });

      const taskTargetsToCreate = getJunctionRecordsFromRecord({
        record: sourceTask,
        junctionFieldName: junctionField.name,
      }).flatMap((taskTarget) => {
        const linkedColumns = targetJoinColumnNames.filter((joinColumnName) =>
          isNonEmptyString(taskTarget[joinColumnName]),
        );

        return linkedColumns.length === 0
          ? []
          : [
              {
                [sourceJoinColumnName]: followUpTask.id,
                ...Object.fromEntries(
                  linkedColumns.map((joinColumnName) => [
                    joinColumnName,
                    taskTarget[joinColumnName],
                  ]),
                ),
              },
            ];
      });

      if (taskTargetsToCreate.length > 0) {
        await createTaskTargets({ recordsToCreate: taskTargetsToCreate });
      }

      return followUpTask;
    },
    [
      createTask,
      createTaskTargets,
      junctionField.name,
      sourceJoinColumnName,
      targetJoinColumnNames,
    ],
  );

  return { createFollowUpTask };
};
