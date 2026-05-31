import { Consumer } from 'kafkajs';
import { kafka, KAFKA_TOPIC, KAFKA_GROUP_ID } from '../../config/kafka';
import { KafkaTaskPayload } from './kafka.types';
import { activityRepository } from '../activity/activity.repository';
import { logger, auditLogger } from '../../utils/logger';

class KafkaConsumerService {
  private consumer: Consumer;
  private isRunning = false;

  constructor() {
    this.consumer = kafka.consumer({
      groupId: KAFKA_GROUP_ID,
      heartbeatInterval: 3000,
      sessionTimeout: 30000,
      rebalanceTimeout: 60000,
    });
  }

  async start(): Promise<void> {
    const maxRetries = 10;
    let attempt = 0;

    while (attempt < maxRetries) {
      try {
        await this.consumer.connect();
        logger.info('✅ Kafka consumer connected');

        await this.consumer.subscribe({
          topic: KAFKA_TOPIC,
          fromBeginning: false,
        });
        logger.info(`✅ Kafka consumer subscribed to topic: ${KAFKA_TOPIC}`);

        await this.consumer.run({
          eachMessage: async ({ topic, partition, message }) => {
            try {
              if (!message.value) return;

              const payload = JSON.parse(message.value.toString()) as KafkaTaskPayload;
              logger.info(
                `[KAFKA CONSUME] topic=${topic} partition=${partition} eventType=${payload.eventType} taskId=${payload.taskId}`
              );

              await this.processEvent(payload);
            } catch (error) {
              logger.error('[KAFKA CONSUME ERROR] Failed to process message', { error });
            }
          },
        });

        this.isRunning = true;
        return;
      } catch (error) {
        attempt++;
        if (attempt >= maxRetries) {
          logger.error(`[KAFKA CONSUMER] Failed to start after ${maxRetries} attempts`, { error });
          return;
        }
        const delay = Math.min(Math.pow(2, attempt) * 500, 30000);
        logger.warn(`[KAFKA CONSUMER] Retry ${attempt}/${maxRetries} in ${delay}ms`);
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }

  private async processEvent(payload: KafkaTaskPayload): Promise<void> {
    try {
      await activityRepository.create({
        eventId: payload.eventId,
        taskId: payload.taskId,
        eventType: payload.eventType,
        performedBy: payload.userId,
        timestamp: payload.timestamp,
        before: payload.before,
        after: payload.after,
      });

      auditLogger.info(
        `[AUDIT] eventType=${payload.eventType} taskId=${payload.taskId} performedBy=${payload.userId}`,
        payload
      );
    } catch (error) {
      logger.error('[KAFKA CONSUMER] Failed to write audit log', { error, payload });
    }
  }

  async stop(): Promise<void> {
    if (this.isRunning) {
      await this.consumer.disconnect();
      this.isRunning = false;
      logger.info('Kafka consumer disconnected');
    }
  }
}

export const kafkaConsumer = new KafkaConsumerService();
