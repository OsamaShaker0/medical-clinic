import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { HealthRecord } from './health-record.entity.js';

@Entity('past_operations')
export class PastOperations {
  @PrimaryGeneratedColumn('uuid')
  id: string;
  @ManyToMany(() => HealthRecord, (healthRecord) => healthRecord.pastOperations)
  report: HealthRecord[];
  @Column({ type: 'varchar', nullable: false })
  operationName: string;
  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;
  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
