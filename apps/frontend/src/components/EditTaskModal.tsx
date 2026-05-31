import React, { useState } from 'react';
import { useUpdateTaskMutation } from '../api/tasksApi';
import { useNotifications } from '../hooks/useNotifications';
import { Task, UpdateTaskRequest } from '../types';

interface EditTaskModalProps {
  task: Task;
  onClose: () => void;
}

const EditTaskModal: React.FC<EditTaskModalProps> = ({ task, onClose }) => {
  const [updateTask, { isLoading }] = useUpdateTaskMutation();
  const notifications = useNotifications();

  const [form, setForm] = useState<UpdateTaskRequest>({
    title: task.title,
    description: task.description ?? '',
    status: task.status,
    priority: task.priority,
    assigneeId: task.assigneeId ?? null,
    dueDate: task.dueDate ?? null,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload: UpdateTaskRequest = {
        title: form.title,
        description: form.description || null,
        status: form.status,
        priority: form.priority,
        assigneeId: form.assigneeId || null,
        dueDate: form.dueDate || null,
      };
      await updateTask({ id: task.id, data: payload }).unwrap();
      notifications.success('Task updated successfully!');
      onClose();
    } catch {
      notifications.error('Failed to update task.');
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-dark-700">
          <h2 className="text-lg font-semibold text-white">Edit Task</h2>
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
            <label className="label" htmlFor="edit-title">
              Title *
            </label>
            <input
              id="edit-title"
              name="title"
              type="text"
              value={form.title ?? ''}
              onChange={handleChange}
              className="input-field"
              required
              autoFocus
            />
          </div>

          {/* Description */}
          <div>
            <label className="label" htmlFor="edit-desc">
              Description
            </label>
            <textarea
              id="edit-desc"
              name="description"
              value={form.description ?? ''}
              onChange={handleChange}
              className="input-field resize-none"
              rows={3}
            />
          </div>

          {/* Status & Priority */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label" htmlFor="edit-status">
                Status
              </label>
              <select
                id="edit-status"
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
              <label className="label" htmlFor="edit-priority">
                Priority
              </label>
              <select
                id="edit-priority"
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
            <label className="label" htmlFor="edit-due">
              Due Date
            </label>
            <input
              id="edit-due"
              name="dueDate"
              type="datetime-local"
              value={form.dueDate ? form.dueDate.replace('Z', '').slice(0, 16) : ''}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  dueDate: e.target.value ? new Date(e.target.value).toISOString() : null,
                }))
              }
              className="input-field"
            />
          </div>

          {/* Meta */}
          <div className="text-xs text-dark-500 border-t border-dark-700 pt-4">
            <p>
              Created by <span className="text-dark-400">{task.createdBy?.name ?? 'Unknown'}</span>
            </p>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">
              Cancel
            </button>
            <button type="submit" disabled={isLoading} className="btn-primary flex-1">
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
                  Saving...
                </span>
              ) : (
                'Save Changes'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditTaskModal;
