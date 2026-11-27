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
  @OneToMany(() => Appointment, (appointment) => appointment.receptionist)
  appointments: Relation<Appointment>[];
  phone: string;
  @Column({ type: 'timestamptz' })
  shiftTime: Date;
  @CreateDateColumn({
    type: 'timestamptz',
  })
  createdAt: Date;
  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
