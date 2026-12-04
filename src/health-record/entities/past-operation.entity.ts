import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
  UpdateDateColumn,
} from 'typeorm';
import { HealthRecord } from './health-record.entity.js';

// One row = one operation that happened to one patient.
@Entity('past_operations')
export class PastOperations {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => HealthRecord, (record) => record.pastOperations, {
    onDelete: 'CASCADE',
  })
  healthRecord: Relation<HealthRecord>;

  @Column({ type: 'varchar', nullable: false })
  operationName: string;

  @Column({ type: 'date', nullable: true })
  operationDate?: string;

  @Column({ type: 'text', nullable: true })
  notes?: string;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
