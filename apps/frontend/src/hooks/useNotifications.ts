import { useAppDispatch } from './useAppDispatch';
import { addNotification, removeNotification } from '../store/notificationSlice';

interface UseNotificationsReturn {
  success: (message: string, title?: string) => void;
  error: (message: string, title?: string) => void;
  info: (message: string, title?: string) => void;
  warning: (message: string, title?: string) => void;
  dismiss: (id: string) => void;
}

export function useNotifications(): UseNotificationsReturn {
  const dispatch = useAppDispatch();

  const notify = (
    type: 'success' | 'error' | 'info' | 'warning',
    message: string,
    title?: string
  ) => {
    dispatch(addNotification({ type, message, title }));
  };

  return {
    success: (message, title) => notify('success', message, title),
    error: (message, title) => notify('error', message, title),
    info: (message, title) => notify('info', message, title),
    warning: (message, title) => notify('warning', message, title),
    dismiss: (id) => dispatch(removeNotification(id)),
  };
}
