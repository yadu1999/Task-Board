import { TaskPriority } from '../types';

export const priorityConfig: Record<
  TaskPriority,
  { label: string; className: string; dotColor: string }
> = {
  low: {
    label: 'Low',
    className: 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30',
    dotColor: 'bg-emerald-400',
  },
  medium: {
    label: 'Medium',
    className: 'bg-amber-500/20 text-amber-400 border border-amber-500/30',
    dotColor: 'bg-amber-400',
  },
  high: {
    label: 'High',
    className: 'bg-red-500/20 text-red-400 border border-red-500/30',
    dotColor: 'bg-red-400',
  },
};

export function getPriorityConfig(priority: TaskPriority) {
  return priorityConfig[priority] ?? priorityConfig.medium;
}
