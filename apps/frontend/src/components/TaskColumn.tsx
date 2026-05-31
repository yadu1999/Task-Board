import React from 'react';
import { Droppable } from '@hello-pangea/dnd';
import { Task, TaskStatus } from '../types';
import TaskCard from './TaskCard';

interface ColumnConfig {
  id: TaskStatus;
  label: string;
  color: string;
  dotColor: string;
  bgColor: string;
}

export const COLUMN_CONFIG: ColumnConfig[] = [
  {
    id: 'todo',
    label: 'Todo',
    color: 'text-dark-300',
    dotColor: 'bg-dark-400',
    bgColor: 'bg-dark-800/60',
  },
  {
    id: 'in_progress',
    label: 'In Progress',
    color: 'text-amber-400',
    dotColor: 'bg-amber-400',
    bgColor: 'bg-amber-500/5',
  },
  {
    id: 'done',
    label: 'Done',
    color: 'text-emerald-400',
    dotColor: 'bg-emerald-400',
    bgColor: 'bg-emerald-500/5',
  },
];

interface TaskColumnProps {
  status: TaskStatus;
  tasks: Task[];
  onAddTask?: () => void;
}

const TaskColumn: React.FC<TaskColumnProps> = ({ status, tasks, onAddTask }) => {
  const config = COLUMN_CONFIG.find((c) => c.id === status)!;

  return (
    <div className="flex flex-col w-full min-w-[300px] max-w-[360px]">
      {/* Column Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${config.dotColor}`} />
          <h2 className={`text-sm font-semibold uppercase tracking-wider ${config.color}`}>
            {config.label}
          </h2>
          <span className="ml-1 text-xs font-bold text-dark-500 bg-dark-700 rounded-full px-2 py-0.5">
            {tasks.length}
          </span>
        </div>
        {status === 'todo' && onAddTask && (
          <button
            onClick={onAddTask}
            className="p-1 rounded-md text-dark-400 hover:text-brand-400 hover:bg-brand-500/10 transition-all duration-150"
            title="Add task"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4v16m8-8H4"
              />
            </svg>
          </button>
        )}
      </div>

      {/* Droppable Area */}
      <Droppable droppableId={status}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={`flex-1 min-h-[200px] rounded-xl p-3 transition-colors duration-200 ${
              config.bgColor
            } ${
              snapshot.isDraggingOver
                ? 'border-2 border-dashed border-brand-500/50 bg-brand-500/5'
                : 'border-2 border-transparent'
            }`}
          >
            <div className="flex flex-col gap-3">
              {tasks.map((task, index) => (
                <TaskCard key={task.id} task={task} index={index} />
              ))}
              {provided.placeholder}
              {tasks.length === 0 && !snapshot.isDraggingOver && (
                <div className="flex flex-col items-center justify-center py-12 text-dark-600">
                  <svg
                    className="w-12 h-12 mb-3 opacity-30"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1}
                      d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                    />
                  </svg>
                  <p className="text-xs">No tasks here</p>
                </div>
              )}
            </div>
          </div>
        )}
      </Droppable>
    </div>
  );
};

export default TaskColumn;
