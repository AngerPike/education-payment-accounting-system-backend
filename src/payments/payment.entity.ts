import { Column, Entity, Index, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Student } from '../students/student.entity.js';

@Entity('payments')
@Index(['studentId'])
export class Payment {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'student_id' })
  studentId: number;

  @ManyToOne(() => Student, { onDelete: 'RESTRICT' })
  student: Student;

  @Column({ type: 'numeric', precision: 12, scale: 2 })
  amount: number;

  @Column({ name: 'paid_at', type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  paidAt: Date;

  @Column({ default: 'cash' })
  method: string;
}