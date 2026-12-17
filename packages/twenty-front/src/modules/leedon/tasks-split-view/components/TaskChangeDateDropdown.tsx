import { t } from '@lingui/core/macro';
import { isNonEmptyString } from '@sniptt/guards';
import { Temporal } from 'temporal-polyfill';
import { CoreObjectNameSingular } from 'twenty-shared/types';
import { Dropdown } from 'twenty-ui/components/navigation';
import { IconCalendarEvent } from 'twenty-ui/icon';
import { Button } from 'twenty-ui/primitives/input';

import { useUpdateOneRecord } from '@/object-record/hooks/useUpdateOneRecord';
import { DateTimePicker } from '@/ui/input/components/internal/date/components/DateTimePicker';
import { useUserTimezone } from '@/ui/input/components/internal/date/hooks/useUserTimezone';
import { DropdownContent } from '@/ui/layout/dropdown/components/DropdownContent';
import { DropdownRoot } from '@/ui/layout/dropdown/components/DropdownRoot';
import { useCloseDropdown } from '@/ui/layout/dropdown/hooks/useCloseDropdown';

type TaskChangeDateDropdownProps = {
  taskId: string;
  dueAt: string | null;
};

export const TaskChangeDateDropdown = ({
  taskId,
  dueAt,
}: TaskChangeDateDropdownProps) => {
  const dropdownId = `task-change-date-${taskId}`;
  const { userTimezone } = useUserTimezone();
  const { updateOneRecord } = useUpdateOneRecord();
  const { closeDropdown } = useCloseDropdown();

  const currentDueAt = isNonEmptyString(dueAt)
    ? Temporal.Instant.from(dueAt).toZonedDateTimeISO(userTimezone)
    : null;

  const updateDueAt = (newDueAt: Temporal.ZonedDateTime | null) => {
    closeDropdown(dropdownId);

    void updateOneRecord({
      objectNameSingular: CoreObjectNameSingular.Task,
      idToUpdate: taskId,
      updateOneRecordInput: {
        dueAt: newDueAt?.toInstant().toString() ?? null,
      },
    });
  };

  return (
    <DropdownRoot dropdownId={dropdownId} type="menu">
      <Dropdown.Trigger
        render={
          <Button
            variant="outline"
            color="neutral"
            size="sm"
            startIcon={<IconCalendarEvent size={14} />}
          >
            {t`Change Date`}
          </Button>
        }
      />
      <DropdownContent align="end" aria-label={t`Change due date`}>
        <DateTimePicker
          instanceId={dropdownId}
          date={currentDueAt}
          // onChange also fires on month navigation; onClose fires on a picked day
          onClose={updateDueAt}
          onClear={() => updateDueAt(null)}
          clearable
          hideHeaderInput
          timeZone={userTimezone}
        />
      </DropdownContent>
    </DropdownRoot>
  );
};
