import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditLog } from '../entities/audit-log.entity';

export interface LogEntry {
  userId: string;
  action: string;
  resource: string;
  resourceId: string;
  details?: string;
}

@Injectable()
export class AuditService {
  constructor(
    @InjectRepository(AuditLog)
    private readonly authLogRepo: Repository<AuditLog>,
  ) { }

  async addLog(entry: LogEntry): Promise<void> {
    await this.authLogRepo.save(this.authLogRepo.create(entry));
  }

  findAll(): Promise<AuditLog[]> {
    return this.authLogRepo.find({
      relations: ['user'],
      order: { timestamp: 'DESC' },
    });
  }
}
