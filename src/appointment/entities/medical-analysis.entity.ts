import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  type Relation
} from 'typeorm';
import { Appointment } from './appointment.entity.js';

@Entity('medical_analysis')
export class MedicalAnalysis {
  @PrimaryGeneratedColumn('uuid')
  id: string;
  @ManyToOne(() => Appointment, (appointment) => appointment.medicalAnalysis)
  appointment: Relation<Appointment>;
  @Column({ type: 'varchar', nullable: false })
  analysisName: string;
  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;
  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
