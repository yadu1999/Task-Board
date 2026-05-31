import { useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAppDispatch, useAppSelector } from './useAppDispatch';
import { tasksApi } from '../api/tasksApi';
import { addNotification } from '../store/notificationSlice';
import { SocketTaskEvent } from '../types';

const SOCKET_URL = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3001';

export function useSocket(): void {
  const dispatch = useAppDispatch();
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    if (!isAuthenticated) {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
      return;
    }

    const socket = io(SOCKET_URL, {
      withCredentials: true,
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      console.info('[Socket.IO] Connected:', socket.id);
    });

    socket.on('disconnect', (reason) => {
      console.info('[Socket.IO] Disconnected:', reason);
    });

    socket.on('connect_error', (err) => {
      console.error('[Socket.IO] Connection error:', err.message);
    });

    socket.on('task.created', (event: SocketTaskEvent) => {
      dispatch(tasksApi.util.invalidateTags([{ type: 'Task', id: 'LIST' }]));
      dispatch(
        addNotification({
          type: 'success',
          title: 'Task Created',
          message: `"${event.task.title}" was created`,
        })
      );
    });

    socket.on('task.updated', (event: SocketTaskEvent) => {
      dispatch(
        tasksApi.util.invalidateTags([
          { type: 'Task', id: 'LIST' },
          { type: 'Task', id: event.task.id },
        ])
      );
      dispatch(
        addNotification({
          type: 'info',
          title: 'Task Updated',
          message: `"${event.task.title}" was updated`,
        })
      );
    });

    socket.on('task.deleted', (event: SocketTaskEvent) => {
      dispatch(tasksApi.util.invalidateTags([{ type: 'Task', id: 'LIST' }]));
      dispatch(
        addNotification({
          type: 'warning',
          title: 'Task Deleted',
          message: `"${event.task.title}" was deleted`,
        })
      );
    });

    return () => {
      socket.off('task.created');
      socket.off('task.updated');
      socket.off('task.deleted');
      socket.disconnect();
    };
  }, [isAuthenticated, dispatch]);
}
