import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('audit_logs')
export class AuditLog {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 100 })
  action: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  entity: string;

  @Column({ type: 'int', nullable: true })
  entityId: number;

  @Column({ type: 'json', nullable: true })
  details: any;

  @Column({ type: 'varchar', length: 100, nullable: true })
  performedBy: string;

  @CreateDateColumn()
  createdAt: Date;
}
