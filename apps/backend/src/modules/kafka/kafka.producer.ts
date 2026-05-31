import { Producer } from 'kafkajs';
import { kafka, KAFKA_TOPIC } from '../../config/kafka';
import { KafkaTaskPayload } from './kafka.types';
import { logger } from '../../utils/logger';

class KafkaProducerService {
  private producer: Producer;
  private isConnected = false;

  constructor() {
    this.producer = kafka.producer({
      allowAutoTopicCreation: true,
      transactionTimeout: 30000,
    });
  }

  async connect(): Promise<void> {
    try {
      await this.producer.connect();
      this.isConnected = true;
      logger.info('✅ Kafka producer connected');
    } catch (error) {
      logger.error('❌ Kafka producer connection failed', { error });
      throw error;
    }
  }

  async disconnect(): Promise<void> {
    if (this.isConnected) {
      await this.producer.disconnect();
      this.isConnected = false;
      logger.info('Kafka producer disconnected');
    }
  }

  async publish(payload: KafkaTaskPayload): Promise<void> {
    if (!this.isConnected) {
      logger.warn('Kafka producer not connected; skipping publish');
      return;
    }

    const maxRetries = 3;
    let attempt = 0;

    while (attempt < maxRetries) {
      try {
        await this.producer.send({
          topic: KAFKA_TOPIC,
          messages: [
            {
              key: payload.taskId,
              value: JSON.stringify(payload),
              headers: {
                eventType: payload.eventType,
                timestamp: payload.timestamp,
              },
            },
          ],
        });
        logger.info(
          `[KAFKA PUBLISH] eventType=${payload.eventType} taskId=${payload.taskId} eventId=${payload.eventId}`
        );
        return;
      } catch (error) {
        attempt++;
        if (attempt >= maxRetries) {
          logger.error(
            `[KAFKA PUBLISH ERROR] Failed after ${maxRetries} attempts for taskId=${payload.taskId}`,
            { error }
          );
          throw error;
        }
        const delay = Math.pow(2, attempt) * 100;
        logger.warn(
          `[KAFKA RETRY] attempt=${attempt} taskId=${payload.taskId} retrying in ${delay}ms`
        );
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }
}

export const kafkaProducer = new KafkaProducerService();
