import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity({ name: 'cities' })
export class City {
  @PrimaryGeneratedColumn()
  city_id: number;

  @Column({ type: 'varchar', length: 50, unique: true })
  city_name: string;

  @Column({ type: 'varchar', length: 200, nullable: true })
  city_description: string;

  @CreateDateColumn({ name: 'city_created_at' })
  city_createdAt: Date;

  @UpdateDateColumn({ name: 'city_updated_at' })
  city_updatedAt: Date;

  @DeleteDateColumn({ name: 'city_deleted_at' })
  city_deletedAt: Date;
}
