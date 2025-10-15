import { Injectable } from '@nestjs/common';
import { DataSource, QueryRunner } from 'typeorm';
import { AuditLog } from '../entities/audit-log.entity';

@Injectable()
export class TransactionService {
  constructor(private readonly dataSource: DataSource) {}

  async executeInTransaction<T>(
    callback: (queryRunner: QueryRunner) => Promise<{ result: T; logs?: AuditLog[] }>,
  ): Promise<T> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const { result, logs } = await callback(queryRunner);

      // If logs are provided, store them before committing
      if (logs && logs.length > 0) {
        await queryRunner.manager.insert(AuditLog, logs);
      }

      await queryRunner.commitTransaction();
      return result;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
}
