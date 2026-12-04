import {
  Column,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { Drug } from './drug.entity.js';
import { Prescription } from './prescription.entity.js';

@Entity('prescription_items')
export class PrescriptionItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Drug)
  drug: Relation<Drug>;

  @ManyToOne(
    () => Prescription,
    (prescription) => prescription.prescriptionItems,
    { onDelete: 'CASCADE' },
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
  instructions: string;
}
