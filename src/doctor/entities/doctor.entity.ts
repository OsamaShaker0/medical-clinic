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
import { UserRoleEnum } from '../../auth/enums/users-role.enum.js';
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
    type: 'text',
    nullable: true,
    default: null,
  })
  hashedRefreshToken: string | null;
  @Column({ type: 'enum', enum: UserRoleEnum, default: UserRoleEnum.DOCTOR })
  role: UserRoleEnum.DOCTOR;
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

  @Column({
    type: 'varchar',
    nullable: true,
    default: null,
  })
  hashedVerifyEmailToken: string | null;
  @Column({
    type: 'boolean',
    default: false,
  })
  isVerified: boolean;

  @Column({
    type: 'varchar',
    nullable: true,
    default: null,
  })
  hashedForgetPasswordToken: string | null;

  @Column({ type: 'timestamptz', nullable: true, default: null })
  verifyEmailTokenExpiresAt: Date | null;

  @Column({ type: 'timestamptz', nullable: true, default: null })
  forgetPasswordTokenExpiresAt: Date | null;

  @Column({ type: 'timestamptz', nullable: true, default: null })
  refreshTokenExpiresAt: Date | null;

  @OneToMany(() => Appointment, (appointment) => appointment.doctor, {
    nullable: true,
  })
  appointments: Relation<Appointment>[];
  @CreateDateColumn({
    type: 'timestamptz',
  })
  createdAt: Date;
  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
