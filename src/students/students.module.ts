
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Student } from './student.entity.js';
import { Payment } from '../payments/payment.entity.js';
import { StudentsController } from './students.controller.js';
import { StudentsService } from './students.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([Student, Payment])], // добавили Payment
  controllers: [StudentsController],
  providers: [StudentsService],
})
export class StudentsModule {}