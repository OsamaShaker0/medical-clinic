import {
  Column,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { Drug } from './drug.entity.js';
import { Prescription } from './prescription.entity.js';

@Entity('prescription_items')
export class PrescriptionItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;
  @OneToMany(() => Drug, (drug) => drug.prescriptionItem)
  drug: Drug;
  @ManyToOne(
    () => Prescription,
    (Prescription) => Prescription.prescriptionItems,
  )
  prescription: Relation<Prescription>;
  @Column()
  dosage: string;
  @Column()
  frequencyPerDay: string;
  @Column()
  duration: string;
  @Column()
  quantity: string;
  @Column()
  instructure: string;
}
