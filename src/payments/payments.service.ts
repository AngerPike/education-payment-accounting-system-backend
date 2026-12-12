import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Payment } from './payment.entity.js';
import { Student } from '../students/student.entity.js';
import { CreatePaymentDto } from './dto/create-payment.dto.js';

@Injectable()
export class PaymentsService {
  constructor(
    @InjectRepository(Payment)
    private readonly paymentsRepo: Repository<Payment>,
    @InjectRepository(Student)
    private readonly studentsRepo: Repository<Student>,
    private readonly dataSource: DataSource,
  ) {}

  // Реестр должников
  async findDebtors(minDays?: number) {
    const qb = this.studentsRepo
      .createQueryBuilder('s')
      .leftJoin('payments', 'p', 'p.student_id = s.id')
      .select([
        's.id AS "studentId"',
        's.full_name AS "fullName"',
        's.group_name AS "groupName"',
        's.total_due::float8 AS "totalDue"',
        'COALESCE(SUM(p.amount), 0)::float8 AS "paid"',
      ])
      .addSelect('s.total_due - COALESCE(SUM(p.amount), 0)::float8', 'debt')
      .groupBy('s.id')
      .having('s.total_due - COALESCE(SUM(p.amount), 0) > 0')
      .orderBy('debt', 'DESC');

    if (minDays) {
      qb.having('s.total_due - COALESCE(SUM(p.amount), 0) > 0');
    }
    return qb.getRawMany();
  }

  async create(dto: CreatePaymentDto) {
    // Проверки и вставка в одной транзакции
    return this.dataSource.transaction(async (manager) => {
      const student = await manager.findOne(Student, {
        where: { id: dto.studentId },
      });
      if (!student) throw new NotFoundException('Студент не найден');

      const paid = await manager
        .getRepository(Payment)
        .sum('amount', { studentId: dto.studentId });

      const balance = Number(student.totalDue) - Number(paid);
      if (Number(dto.amount) > balance) {
        throw new BadRequestException(
          `Платёж превышает остаток задолженности (${balance} руб.)`,
        );
      }

      const payment = manager.create(Payment, {
        studentId: dto.studentId,
        amount: dto.amount,
        method: dto.method ?? 'cash',
      });
      return manager.save(payment);
    });
  }

  findByStudent(studentId: number) {
    return this.paymentsRepo.find({
      where: { studentId },
      order: { paidAt: 'DESC' },
    });
  }
}