import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  type Relation,
  UpdateDateColumn,
} from 'typeorm';
import { AppointmentStatusEnum } from '../enums/appointment-status.enum.js';
import { MedicalAnalysis } from './medical-analysis.entity.js';
import { Doctor } from '../../doctor/entities/doctor.entity.js';
import { Patient } from '../../patient/entities/patient.entity.js';
import { Receptionist } from '../../receptionist/entities/receptionist.entity.js';
import { Prescription } from '../../prescription/entities/prescription.entity.js';

@Entity('appointments')
export class Appointment {
  @PrimaryGeneratedColumn('uuid')
  id: string;
  @Column({ type: 'timestamptz', nullable: false })
  scheduledAt: Date;
  @Column({ type: 'int', default: 30 })
  durationMinutes: number;
  @Column({
    type: 'enum',
    enum: AppointmentStatusEnum,
    default: AppointmentStatusEnum.PENDING,
  })
  status: AppointmentStatusEnum;
  @Column({
    type: 'text',
    nullable: true,
  })
  notes?: string;
  @ManyToOne(() => Doctor, (doctor) => doctor.appointments)
  doctor: Relation<Doctor>;
  @ManyToOne(() => Patient, (patient) => patient.appointments)
  patient: Relation<Patient>;
  @ManyToOne(() => Receptionist, (receptionist) => receptionist.appointments)
  receptionist: Relation<Receptionist>;
  @OneToOne(() => Prescription)
  @JoinColumn()
  prescription: Relation<Prescription>;
  @OneToMany(() => MedicalAnalysis, (medical) => medical.appointment)
  medicalAnalysis: MedicalAnalysis[];
  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;
  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
