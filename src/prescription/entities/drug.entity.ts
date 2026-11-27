import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
  UpdateDateColumn,
} from 'typeorm';
import { PrescriptionItem } from './prescription-items.entity.js';

@Entity('drugs')
export class Drug {
  @PrimaryGeneratedColumn('uuid')
  id: string;
  @Column({ type: 'varchar', nullable: false })
  name: string;
  @Column({ type: 'text', nullable: true })
  description: string;
  @ManyToOne(
    () => PrescriptionItem,
    (prescriptionItem) => prescriptionItem.drug,
  )
  prescriptionItem: Relation<PrescriptionItem>;
  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;
  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
