import { Kafka, logLevel } from 'kafkajs';
import { env } from './env';

const brokers = env.KAFKA_BROKERS.split(',').map((b) => b.trim());

export const kafka = new Kafka({
  clientId: env.KAFKA_CLIENT_ID,
  brokers,
  logLevel: logLevel.WARN,
  retry: {
    initialRetryTime: 300,
    retries: 10,
    factor: 0.2,
    multiplier: 2,
    maxRetryTime: 30000,
  },
});

export const KAFKA_TOPIC = env.KAFKA_TOPIC;
export const KAFKA_GROUP_ID = env.KAFKA_GROUP_ID;
