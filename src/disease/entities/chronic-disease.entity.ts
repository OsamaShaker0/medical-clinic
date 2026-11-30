import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToMany,
  PrimaryGeneratedColumn,
  type Relation,
  UpdateDateColumn,
} from 'typeorm';
import { ReportChronicDisaese } from './report-chronic-disease.entity.js';

@Entity('chronic_disaese')
export class ChronicDisease {
  @PrimaryGeneratedColumn('uuid')
  id: string;
  @Column({ type: 'varchar', nullable: false, unique: true })
  name: string;
  @ManyToMany(
    () => ReportChronicDisaese,
    (reportChronicDisease) => reportChronicDisease.chronicDisaese,
  )
  reportChronicDisease: Relation<ReportChronicDisaese>[];
  @Column({ type: 'text', nullable: true })
  description?: string;
  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;
  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
