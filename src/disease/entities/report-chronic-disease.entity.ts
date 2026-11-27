import {
  Column,
  Entity,
  ManyToMany,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { HealthRecord } from '../../health-record/entities/health-record.entity.js';
import { ChronicDisease } from './chronic-disease.entity.js';

@Entity('report_chronic_disease')
export class ReportChronicDisaese {
  @PrimaryGeneratedColumn('uuid')
  id: string;
  @ManyToOne(
    () => HealthRecord,
    (healthRecord) => healthRecord.reportChronicDisaese,
  )
  healthRecord: Relation<HealthRecord>;
  @ManyToMany(() => ChronicDisease, (chronic) => chronic.reportChronicDisease)
  chronicDisaese: Relation<ChronicDisease>[];
  @Column({ type: 'timestamptz' })
  diagnosticDate: Date;
  @Column({ type: 'text', nullable: true })
  notes?: string;
}
