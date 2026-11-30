import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  type Relation,
  UpdateDateColumn,
} from 'typeorm';
import { PrescriptionItem } from './prescription-items.entity.js';
import { Appointment } from '../../appointment/entities/appointment.entity.js';
import { Patient } from '../../patient/entities/patient.entity.js';

@Entity('prescription')
export class Prescription {
  @PrimaryGeneratedColumn('uuid')
  id: string;
  @OneToMany(
    () => PrescriptionItem,
    (prescriptionItems) => prescriptionItems.prescription,
  )
  @ManyToOne(() => Patient, (patient) => patient.allPrescriptions)
  patient: Relation<Patient>;
  prescriptionItems: PrescriptionItem[];
  @OneToOne(() => Appointment, (appointment) => appointment.prescription)
  appointment: Relation<Appointment>;
  @Column({ type: 'text', nullable: true })
  notes?: string;
  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;
  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
