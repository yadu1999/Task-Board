import mongoose, { Document, Schema } from 'mongoose';
import { AuditLog, KafkaEventType } from '../../types/shared';

export type AuditLogDocument = AuditLog & Document;

const auditLogSchema = new Schema<AuditLogDocument>(
  {
    eventId: { type: String, required: true, unique: true, index: true },
    taskId: { type: String, required: true, index: true },
    eventType: {
      type: String,
      required: true,
      enum: ['TASK_CREATED', 'TASK_UPDATED', 'TASK_DELETED'] satisfies KafkaEventType[],
    },
    performedBy: { type: String, required: true },
    timestamp: { type: String, required: true },
    before: { type: Schema.Types.Mixed, default: null },
    after: { type: Schema.Types.Mixed, default: null },
  },
  {
    collection: 'task_audit_logs',
    timestamps: false,
    versionKey: false,
  }
);

auditLogSchema.index({ taskId: 1, timestamp: -1 });
auditLogSchema.index({ performedBy: 1 });

export const AuditLogModel = mongoose.model<AuditLogDocument>('AuditLog', auditLogSchema);
