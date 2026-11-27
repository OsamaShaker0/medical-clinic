import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  type Relation,
  UpdateDateColumn,
} from 'typeorm';
import { PatientGenderEnum } from '../enums/patient-gender.enum.js';
import { Appointment } from '../../appointment/entities/appointment.entity.js';
import { Prescription } from '../../prescription/entities/prescription.entity.js';
import { HealthRecord } from '../../health-record/entities/health-record.entity.js';

@Entity('patients')
export class Patient {
  @PrimaryGeneratedColumn('uuid')
  id: string;
  @Column({
    type: 'varchar',
    length: 20,
    nullable: false,
  })
  firstName: string;
  @Column({
    type: 'varchar',
    length: 20,
    nullable: false,
  })
  middleName: string;
  @Column({
    type: 'varchar',
    length: 20,
    nullable: false,
  })
  lastName: string;
  @Column({
    type: 'varchar',
    nullable: false,
  })
  phone: string;
  @Column({ type: 'timestamptz', nullable: false })
  dateOfBirth: Date;
  @Column({ type: 'text', nullable: false })
  address: string;
  @Column({ type: 'enum', enum: PatientGenderEnum })
  gender: PatientGenderEnum;
  @OneToOne(() => HealthRecord, (healthRecord) => healthRecord.patient)
  @JoinColumn()
  healthReport: Relation<HealthRecord>;
  @OneToMany(() => Appointment, (appointment) => appointment.patient)
  appointments: Relation<Appointment>[];
  @OneToMany(() => Prescription, (prescription) => prescription.patient)
  allPrescriptions: Relation<Prescription>[];
  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;
  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
