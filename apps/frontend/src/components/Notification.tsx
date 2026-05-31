import React, { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../hooks/useAppDispatch';
import { removeNotification } from '../store/notificationSlice';
import type { NotificationItem } from '../store/notificationSlice';

const ICON_MAP = {
  success: (
    <svg
      className="w-5 h-5 text-emerald-400 flex-shrink-0"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    </svg>
  ),
  error: (
    <svg
      className="w-5 h-5 text-red-400 flex-shrink-0"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    </svg>
  ),
  info: (
    <svg
      className="w-5 h-5 text-brand-400 flex-shrink-0"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    </svg>
  ),
  warning: (
    <svg
      className="w-5 h-5 text-amber-400 flex-shrink-0"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
      />
    </svg>
  ),
};

const BORDER_MAP = {
  success: 'border-emerald-500/30',
  error: 'border-red-500/30',
  info: 'border-brand-500/30',
  warning: 'border-amber-500/30',
};

const AUTO_DISMISS_MS = 5000;

const NotificationToast: React.FC<{ item: NotificationItem }> = ({ item }) => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const timer = setTimeout(() => {
      dispatch(removeNotification(item.id));
    }, AUTO_DISMISS_MS);
    return () => clearTimeout(timer);
  }, [item.id, dispatch]);

  return (
    <div
      className={`flex items-start gap-3 w-full max-w-sm rounded-xl border bg-dark-800 p-4 shadow-2xl animate-slide-in ${BORDER_MAP[item.type]}`}
    >
      {ICON_MAP[item.type]}
      <div className="flex-1 min-w-0">
        {item.title && <p className="text-sm font-semibold text-dark-100">{item.title}</p>}
        <p className="text-sm text-dark-300">{item.message}</p>
      </div>
      <button
        onClick={() => dispatch(removeNotification(item.id))}
        className="p-1 rounded-md text-dark-500 hover:text-white transition-colors"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M6 18L18 6M6 6l12 12"
          />
        </svg>
      </button>
    </div>
  );
};

const NotificationContainer: React.FC = () => {
  const items = useAppSelector((state) => state.notifications.items);

  return (
    <div
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-3 pointer-events-none"
      aria-live="polite"
      aria-atomic="false"
    >
      {items.map((item) => (
        <div key={item.id} className="pointer-events-auto">
          <NotificationToast item={item} />
        </div>
      ))}
    </div>
  );
};

export default NotificationContainer;
