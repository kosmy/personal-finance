import { Injectable } from '@nestjs/common';
import { CreateExpenseDto } from './dto/create-expense.dto';
import { UpdateExpenseDto } from './dto/update-expense.dto';
import { PrismaService } from '../prisma/prisma.service';
import { FindExpensesDto } from './dto/find-expenses.dto';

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

  async findAllByUserIdPaginated(
    userId: string,
    {
      page,
      limit,
      amountMin,
      amountMax,
      dateFrom,
      dateTo,
      sortBy,
      sortOrder,
      categoryId,
      currency,
    }: FindExpensesDto,
  ) {
    const where = {
      userId,
      amount: {
        gte: amountMin,
        lte: amountMax,
      },
      expendedAt: {
        gte: dateFrom,
        lte: dateTo,
      },
      categoryId,
      currency,
    };

    const [total, data] = await Promise.all([
      this.prismaService.expense.count({
        where,
      }),
      this.prismaService.expense.findMany({
        skip: (page - 1) * limit,
        take: limit,
        orderBy: {
          [sortBy]: sortOrder,
        },
        where,
      }),
    ]);

    return {
      data,
      total,
    };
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
