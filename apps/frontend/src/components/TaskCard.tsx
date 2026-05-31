import React, { useState } from 'react';
import { Draggable } from '@hello-pangea/dnd';
import { Task } from '../types';
import { formatDate, isOverdue } from '../utils/formatDate';
import { getPriorityConfig } from '../utils/priorityColors';
import EditTaskModal from './EditTaskModal';
import { useDeleteTaskMutation } from '../api/tasksApi';
import { useNotifications } from '../hooks/useNotifications';

interface TaskCardProps {
  task: Task;
  index: number;
}

const TaskCard: React.FC<TaskCardProps> = ({ task, index }) => {
  const [showEdit, setShowEdit] = useState(false);
  const [deleteTask, { isLoading: isDeleting }] = useDeleteTaskMutation();
  const notifications = useNotifications();
  const priority = getPriorityConfig(task.priority);
  const overdue = isOverdue(task.dueDate);

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm(`Delete "${task.title}"?`)) return;
    try {
      await deleteTask(task.id).unwrap();
      notifications.success(`Task "${task.title}" deleted`);
    } catch {
      notifications.error('Failed to delete task');
    }
  };

  return (
    <>
      <Draggable draggableId={task.id} index={index}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.draggableProps}
            {...provided.dragHandleProps}
            onClick={() => setShowEdit(true)}
            className={`group relative rounded-xl border p-4 cursor-pointer transition-all duration-200 animate-fade-in ${
              snapshot.isDragging
                ? 'border-brand-500 bg-dark-700 shadow-glow rotate-1 scale-105'
                : 'border-dark-700 bg-dark-800 hover:border-dark-500 hover:shadow-card-hover hover:-translate-y-0.5'
            }`}
          >
            {/* Priority Badge */}
            <div className="flex items-start justify-between gap-2 mb-3">
              <span className={`badge ${priority.className}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${priority.dotColor} mr-1.5`} />
                {priority.label}
              </span>
              <button
                onClick={handleDelete}
                disabled={isDeleting}
                className="opacity-0 group-hover:opacity-100 p-1 rounded-md text-dark-400 hover:text-red-400 hover:bg-red-500/10 transition-all duration-150"
                title="Delete task"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                  />
                </svg>
              </button>
            </div>

            {/* Title */}
            <h3 className="text-sm font-semibold text-dark-100 mb-2 line-clamp-2 leading-snug">
              {task.title}
            </h3>

            {/* Description */}
            {task.description && (
              <p className="text-xs text-dark-400 mb-3 line-clamp-2 leading-relaxed">
                {task.description}
              </p>
            )}

            {/* Footer */}
            <div className="flex items-center justify-between mt-2 pt-2 border-t border-dark-700">
              {/* Assignee */}
              {task.assignee ? (
                <div className="flex items-center gap-1.5">
                  <div className="w-6 h-6 rounded-full bg-brand-600 flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
                    {task.assignee.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-xs text-dark-400 truncate max-w-[80px]">
                    {task.assignee.name}
                  </span>
                </div>
              ) : (
                <div className="w-6 h-6 rounded-full border-2 border-dashed border-dark-600 flex items-center justify-center">
                  <svg
                    className="w-3 h-3 text-dark-500"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                    />
                  </svg>
                </div>
              )}

              {/* Due Date */}
              {task.dueDate && (
                <span
                  className={`flex items-center gap-1 text-xs ${
                    overdue ? 'text-red-400' : 'text-dark-400'
                  }`}
                >
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                  {formatDate(task.dueDate)}
                </span>
              )}
            </div>
          </div>
        )}
      </Draggable>

      {showEdit && <EditTaskModal task={task} onClose={() => setShowEdit(false)} />}
    </>
  );
};

export default TaskCard;
