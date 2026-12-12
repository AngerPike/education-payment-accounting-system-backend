import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Student } from './student.entity.js';
import { CreateStudentDto } from './dto/create-student.dto.js';
import { Payment } from '../payments/payment.entity.js';

@Injectable()
export class StudentsService {
  constructor(
    @InjectRepository(Student)
    private readonly studentsRepo: Repository<Student>,
    @InjectRepository(Payment)
    private readonly paymentsRepo: Repository<Payment>,
  ) {}

  create(dto: CreateStudentDto) {
    return this.studentsRepo.save(dto);
  }

  findAll(query?: string) {
    const qb = this.studentsRepo.createQueryBuilder('s');
    if (query) {
      qb.where('s.full_name ILIKE :q OR s.group_name ILIKE :q', {
        q: `%${query}%`,
      });
    }
    return qb.orderBy('s.full_name').getMany();
  }

 async findOne(id: number) {
  const student = await this.studentsRepo.findOne({ where: { id } });
  if (!student) throw new NotFoundException('Студент не найден');

  const payments = await this.paymentsRepo.find({
    where: { studentId: id },
    order: { paidAt: 'DESC' },
  });

  return { ...student, payments };
}

async remove(id: number) {
  const payments = await this.paymentsRepo.count({ where: { studentId: id } });
  if (payments > 0) {
    throw new ConflictException(
      'У студента есть зарегистрированные платежи — удаление запрещено',
    );
  }
  const res = await this.studentsRepo.delete(id);
  if (!res.affected) throw new NotFoundException('Студент не найден');
  return { deleted: true };
}
}