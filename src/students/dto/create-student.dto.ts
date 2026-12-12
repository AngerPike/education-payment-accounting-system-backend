import { IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class CreateStudentDto {
  @IsString()
  fullName: string;

  @IsOptional()
  @IsString()
  groupName?: string;

  @IsNumber()
  @Min(0)
  totalDue: number;
}