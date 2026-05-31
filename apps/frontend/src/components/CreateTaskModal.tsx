import React, { useState } from 'react';
import { useCreateTaskMutation } from '../api/tasksApi';
import { useNotifications } from '../hooks/useNotifications';
import { TaskStatus, CreateTaskRequest } from '../types';

interface CreateTaskModalProps {
  defaultStatus?: TaskStatus;
  onClose: () => void;
}

const CreateTaskModal: React.FC<CreateTaskModalProps> = ({ defaultStatus = 'todo', onClose }) => {
  const [createTask, { isLoading }] = useCreateTaskMutation();
  const notifications = useNotifications();

  const [form, setForm] = useState<CreateTaskRequest>({
    title: '',
    description: '',
    status: defaultStatus,
    priority: 'medium',
    assigneeId: undefined,
    dueDate: undefined,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;

    try {
      const payload: CreateTaskRequest = {
        ...form,
        dueDate: form.dueDate || undefined,
        description: form.description || undefined,
      };
      await createTask(payload).unwrap();
      notifications.success('Task created successfully!');
      onClose();
    } catch {
      notifications.error('Failed to create task. Please try again.');
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value || undefined }));
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-dark-700">
          <h2 className="text-lg font-semibold text-white">Create New Task</h2>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-dark-400 hover:text-white hover:bg-dark-700 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Title */}
          <div>
            <label className="label" htmlFor="create-title">
              Title *
            </label>
            <input
              id="create-title"
              name="title"
              type="text"
              value={form.title}
              onChange={handleChange}
              placeholder="What needs to be done?"
              className="input-field"
              required
              autoFocus
            />
          </div>

          {/* Description */}
          <div>
            <label className="label" htmlFor="create-desc">
              Description
            </label>
            <textarea
              id="create-desc"
              name="description"
              value={form.description ?? ''}
              onChange={handleChange}
              placeholder="Add more details..."
              className="input-field resize-none h-24"
              rows={3}
            />
          </div>

          {/* Status & Priority */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label" htmlFor="create-status">
                Status
              </label>
              <select
                id="create-status"
                name="status"
                value={form.status}
                onChange={handleChange}
                className="input-field"
              >
                <option value="todo">Todo</option>
                <option value="in_progress">In Progress</option>
                <option value="done">Done</option>
              </select>
            </div>
            <div>
              <label className="label" htmlFor="create-priority">
                Priority
              </label>
              <select
                id="create-priority"
                name="priority"
                value={form.priority}
                onChange={handleChange}
                className="input-field"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>

          {/* Due Date */}
          <div>
            <label className="label" htmlFor="create-due">
              Due Date
            </label>
            <input
              id="create-due"
              name="dueDate"
              type="datetime-local"
              value={form.dueDate ? form.dueDate.replace('Z', '') : ''}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  dueDate: e.target.value ? new Date(e.target.value).toISOString() : undefined,
                }))
              }
              className="input-field"
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading || !form.title.trim()}
              className="btn-primary flex-1"
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                    />
                  </svg>
                  Creating...
                </span>
              ) : (
                'Create Task'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateTaskModal;
