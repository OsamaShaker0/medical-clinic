import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  Relation,
  UpdateDateColumn,
} from 'typeorm';
import { Appointment } from '../../appointment/entities/appointment.entity.js';
import { UserRoleEnum } from '../../auth/enums/users-role.enum.js';
@Entity('receptionists')
export class Receptionist {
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
    nullable: true,
  })
    @Column({
    type: 'text',
    nullable: true,
    default: null,
  })
  hashedRefreshToken: string | null;
  phone: string;
  @Column({
    type: 'enum',
    enum: UserRoleEnum,
    default: UserRoleEnum.RECEPTIONIST,
  })
  role: UserRoleEnum.RECEPTIONIST;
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

  // when each code or token stops being valid
  @Column({ type: 'timestamptz', nullable: true, default: null })
  verifyEmailTokenExpiresAt: Date | null;

  @Column({ type: 'timestamptz', nullable: true, default: null })
  forgetPasswordTokenExpiresAt: Date | null;

  @Column({ type: 'timestamptz', nullable: true, default: null })
  refreshTokenExpiresAt: Date | null;

  @OneToMany(() => Appointment, (appointment) => appointment.receptionist)
  appointments: Relation<Appointment>[];

  @Column({ type: 'text' })
  shiftTime: string;
  @CreateDateColumn({
    type: 'timestamptz',
  })
  createdAt: Date;
  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
