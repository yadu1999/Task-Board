import { Server as HttpServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { env } from '../../config/env';
import { logger } from '../../utils/logger';
import { Task } from '../../types/shared';

let io: SocketIOServer | null = null;

export function initializeSocketIO(httpServer: HttpServer): SocketIOServer {
  io = new SocketIOServer(httpServer, {
    cors: {
      origin: env.FRONTEND_URL,
      credentials: true,
      methods: ['GET', 'POST'],
    },
    transports: ['websocket', 'polling'],
  });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  io.on('connection', (socket: any) => {
    logger.info(`[SOCKET] Client connected: ${socket.id}`);

    socket.on('disconnect', (reason: string) => {
      logger.info(`[SOCKET] Client disconnected: ${socket.id} — reason: ${reason}`);
    });

    socket.on('error', (err: Error) => {
      logger.error(`[SOCKET] Error on ${socket.id}`, { error: err.message });
    });
  });

  logger.info('✅ Socket.IO initialized');
  return io;
}

export function getSocketIO(): SocketIOServer {
  if (!io) {
    throw new Error('Socket.IO has not been initialized. Call initializeSocketIO() first.');
  }
  return io;
}

export const socketService = {
  broadcastTaskCreated(task: Task): void {
    getSocketIO().emit('task.created', { eventType: 'task.created', task });
    logger.info(`[SOCKET BROADCAST] task.created taskId=${task.id}`);
  },

  broadcastTaskUpdated(task: Task): void {
    getSocketIO().emit('task.updated', { eventType: 'task.updated', task });
    logger.info(`[SOCKET BROADCAST] task.updated taskId=${task.id}`);
  },

  broadcastTaskDeleted(task: Task): void {
    getSocketIO().emit('task.deleted', { eventType: 'task.deleted', task });
    logger.info(`[SOCKET BROADCAST] task.deleted taskId=${task.id}`);
  },
};
