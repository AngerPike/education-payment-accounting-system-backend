import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StudentsModule } from './students/students.module.js';
import { PaymentsModule } from './payments/payments.module.js';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'postgres',
      password: '1721',
      database: 'postgres',
      autoLoadEntities: true,
      synchronize: true,
    }),
    StudentsModule,
    PaymentsModule,
  ],
})
export class AppModule {}