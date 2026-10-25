// Confirmed against the dealTask metadata on 2026-10-25: status options are
// OPEN / IN_PROGRESS / DONE / NA, taskType has SECTION, dueDate is a DATE field
// and decisionRequired is a BOOLEAN. Neither status nor taskType has null rows,
// so the neq filters below do not silently drop records.
export const DEAL_TASK_METRIC_FILTERS = {
  notSection: { taskType: { neq: 'SECTION' } },
  isOpen: {
    and: [
      { status: { in: ['OPEN', 'IN_PROGRESS'] } },
      { taskType: { neq: 'SECTION' } },
    ],
  },
  isDone: { status: { eq: 'DONE' } },
  isNotNa: { status: { neq: 'NA' } },
};
