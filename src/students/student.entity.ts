import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('students')
export class Student {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'full_name' })
  fullName: string;

  @Column({ name: 'group_name', nullable: true })
  groupName: string;

  @Column({ name: 'total_due', type: 'numeric', precision: 12, scale: 2, default: 0 })
  totalDue: number;

  @Column({ default: 'active' })
  status: string;
}