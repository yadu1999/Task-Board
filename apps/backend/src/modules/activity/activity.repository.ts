import { AuditLog } from '../../types/shared';
import { AuditLogModel, AuditLogDocument } from './activity.schema';

class ActivityRepository {
  async create(data: AuditLog): Promise<AuditLogDocument> {
    const log = new AuditLogModel(data);
    return log.save();
  }

  async findByTaskId(taskId: string): Promise<AuditLogDocument[]> {
    return AuditLogModel.find({ taskId }).sort({ timestamp: -1 }).exec();
  }

  async findAll(limit = 100): Promise<AuditLogDocument[]> {
    return AuditLogModel.find().sort({ timestamp: -1 }).limit(limit).exec();
  }
}

export const activityRepository = new ActivityRepository();
