import React, { useState } from 'react';
import { DragDropContext, DropResult } from '@hello-pangea/dnd';
import { useGetTasksQuery, useUpdateTaskMutation } from '../api/tasksApi';
import { Task, TaskStatus } from '../types';
import TaskColumn from '../components/TaskColumn';
import CreateTaskModal from '../components/CreateTaskModal';
import { useNotifications } from '../hooks/useNotifications';

const COLUMNS: TaskStatus[] = ['todo', 'in_progress', 'done'];

function groupByStatus(tasks: Task[]): Record<TaskStatus, Task[]> {
  return {
    todo: tasks.filter((t) => t.status === 'todo'),
    in_progress: tasks.filter((t) => t.status === 'in_progress'),
    done: tasks.filter((t) => t.status === 'done'),
  };
}

const BoardPage: React.FC = () => {
  const { data, isLoading, isError, refetch } = useGetTasksQuery();
  const [updateTask] = useUpdateTaskMutation();
  const notifications = useNotifications();
  const [showCreate, setShowCreate] = useState(false);

  const tasks = data?.data?.tasks ?? [];
  const grouped = groupByStatus(tasks);

  const handleDragEnd = async (result: DropResult) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index)
      return;

    const newStatus = destination.droppableId as TaskStatus;

    try {
      await updateTask({ id: draggableId, data: { status: newStatus } }).unwrap();
    } catch {
      notifications.error('Failed to move task. Please try again.');
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
        <div className="w-10 h-10 border-4 border-brand-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-dark-400 text-sm">Loading your board...</p>
      </div>
    );
  }

  if (isError) {

    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
        <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center">
          <svg
            className="w-8 h-8 text-red-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>
        <div className="text-center">
          <p className="text-dark-200 font-medium">Failed to load tasks</p>
          <p className="text-dark-500 text-sm mt-1">Check your connection and try again</p>
        </div>
        <button onClick={refetch} className="btn-secondary text-sm">
          Retry
        </button>
      </div>
    );
  }

  return (
    <>
      {/* Board Header */}
      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-bold text-white">Team Board</h1>
            <p className="text-dark-500 text-sm mt-0.5">
              {tasks.length} task{tasks.length !== 1 ? 's' : ''} · Live updates enabled
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Live indicator */}
            <div className="flex items-center gap-2 text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-full px-3 py-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Live
            </div>

            <button
              onClick={() => setShowCreate(true)}
              className="btn-primary text-sm"
              id="board-create-task-btn"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 4v16m8-8H4"
                />
              </svg>
              New Task
            </button>
          </div>
        </div>

        {/* DnD Board */}
        <DragDropContext onDragEnd={handleDragEnd}>
          <div className="flex gap-6 overflow-x-auto pb-4" id="board-container">
            {COLUMNS.map((status) => (
              <TaskColumn
                key={status}
                status={status}
                tasks={grouped[status]}
                onAddTask={status === 'todo' ? () => setShowCreate(true) : undefined}
              />
            ))}
          </div>
        </DragDropContext>
      </div>

      {showCreate && <CreateTaskModal onClose={() => setShowCreate(false)} />}
    </>
  );
};

export default BoardPage;
