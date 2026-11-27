import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
 type Relation,
  UpdateDateColumn,
} from 'typeorm';
import { DoctorSpecializationEnum } from '../enums/doctor-specialization.js';
import { Appointment } from '../../appointment/entities/appointment.entity.js';
@Entity('doctors')
export class Doctor {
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
    unique: true,
  })
  email: string;
  @Column({
    type: 'varchar',
    nullable: false,
  })
  hashedPassword: string;
  @Column({
    type: 'varchar',
    nullable: false,
  })
  phone: string;
  @Column({
    type: 'enum',
    enum: DoctorSpecializationEnum,
    nullable: false,
  })
  specialization: DoctorSpecializationEnum;
  @CreateDateColumn({
    type: 'timestamptz',
  })
  @OneToMany(()=>Appointment , (appointment)=> appointment.doctor)
  appointments: Relation<Appointment>[]
  createdAt: Date;
  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
