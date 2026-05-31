import http from 'http';
import app from './app';
import { env } from './config/env';
import { connectDatabase, disconnectDatabase } from './config/database';
import { connectRedis, disconnectRedis } from './config/redis';
import { connectMongoDB, disconnectMongoDB } from './config/mongodb';
import { kafkaProducer } from './modules/kafka/kafka.producer';
import { kafkaConsumer } from './modules/kafka/kafka.consumer';
import { initializeSocketIO } from './modules/socket/socket.service';
import { logger } from './utils/logger';

const httpServer = http.createServer(app);
initializeSocketIO(httpServer);

async function bootstrap(): Promise<void> {
  logger.info(`Starting server in ${env.NODE_ENV} mode...`);

  // Connect all databases
  await connectDatabase();
  await connectRedis();
  await connectMongoDB();

  // Start Kafka services (non-blocking — will retry internally)
  await kafkaProducer.connect().catch((err: Error) => {
    logger.error('Kafka producer failed to connect (non-fatal)', { error: err.message });
  });

  kafkaConsumer.start().catch((err: Error) => {
    logger.error('Kafka consumer failed to start (non-fatal)', { error: err.message });
  });

  httpServer.listen(env.PORT, () => {
    logger.info(`✅ Server running on port ${env.PORT}`);
    logger.info(`✅ Health check: http://localhost:${env.PORT}/health`);
  });
}

// ─── Graceful Shutdown ────────────────────────────────────────────────────────
async function gracefulShutdown(signal: string): Promise<void> {
  logger.info(`Received ${signal}. Starting graceful shutdown...`);

  httpServer.close(async () => {
    logger.info('HTTP server closed');

    try {
      await Promise.allSettled([
        disconnectDatabase(),
        disconnectRedis(),
        disconnectMongoDB(),
        kafkaProducer.disconnect(),
        kafkaConsumer.stop(),
      ]);
      logger.info('All connections closed. Exiting.');
      process.exit(0);
    } catch (err) {
      logger.error('Error during graceful shutdown', { error: err });
      process.exit(1);
    }
  });

  // Force exit after 30 seconds
  setTimeout(() => {
    logger.error('Graceful shutdown timed out. Forcing exit.');
    process.exit(1);
  }, 30000);
}

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));
process.on('uncaughtException', (err) => {
  logger.error('Uncaught exception', { error: err.message, stack: err.stack });
  process.exit(1);
});
process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled promise rejection', { reason });
  process.exit(1);
});

bootstrap().catch((err: Error) => {
  logger.error('Failed to bootstrap server', { error: err.message });
  process.exit(1);
});
