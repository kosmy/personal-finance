import { Injectable } from '@nestjs/common';
import { CreateExpenseDto } from './dto/create-expense.dto';
import { UpdateExpenseDto } from './dto/update-expense.dto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ExpensesService {
  constructor(private readonly prismaService: PrismaService) {}

  findOneByUserIdAndId(userId: string, id: string) {
    return this.prismaService.expense.findUnique({
      where: {
        userId,
        id,
      },
    });
  }

  findAllByUserId(userId: string) {
    return this.prismaService.expense.findMany({
      where: {
        userId,
      },
    });
  }

  create(userId: string, data: CreateExpenseDto) {
    return this.prismaService.expense.create({
      data: {
        ...data,
        userId,
      },
    });
  }

  findByUserIdAndCategoryId(userId: string, categoryId: string) {
    return this.prismaService.expense.findFirst({
      where: {
        userId,
        categoryId,
      },
    });
  }

  update(id: string, data: UpdateExpenseDto, userId: string) {
    return this.prismaService.expense.update({
      where: {
        id,
        userId,
      },
      data,
    });
  }

  remove(id: string, userId: string) {
    return this.prismaService.expense.delete({
      where: {
        id,
        userId,
      },
    });
  }
}
