import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Request,
} from '@nestjs/common';
import { ExpensesService } from './expenses.service';
import { CreateExpenseDto } from './dto/create-expense.dto';
import { UpdateExpenseDto } from './dto/update-expense.dto';
import { TokenPayload } from '../auth/strategies/jwt.strategy';
import { CategoriesService } from '../categories/categories.service';
import { FindExpensesDto } from './dto/find-expenses.dto';

@Controller('expenses')
export class ExpensesController {
  constructor(
    private readonly expensesService: ExpensesService,
    private readonly categoriesService: CategoriesService,
  ) {}

  async throwIfCategoryNotFound(userId: string, id: string) {
    const isExisting = Boolean(
      await this.categoriesService.findByUserIdOrGlobalAndId(userId, id),
    );

    if (!isExisting) {
      throw new BadRequestException('Category not found');
    }
  }

  async throwIfExpenseNotFound(userId: string, id: string) {
    const isExisting = Boolean(
      await this.expensesService.findOneByUserIdAndId(userId, id),
    );

    if (!isExisting) {
      throw new BadRequestException('Expense not found');
    }
  }

  @Post()
  async createExpense(
    @Request() { user: { userId } }: { user: TokenPayload },
    @Body() data: CreateExpenseDto,
  ) {
    await this.throwIfCategoryNotFound(userId, data.categoryId);

    return this.expensesService.create(userId, data);
  }

  @Get(':id')
  async getExpense(
    @Request() { user: { userId } }: { user: TokenPayload },
    @Param('id') id: string,
  ) {
    const expense = await this.expensesService.findOneByUserIdAndId(userId, id);

    if (!expense) {
      throw new BadRequestException('Expense not found');
    }

    return expense;
  }

  @Get()
  getExpenses(
    @Request() { user: { userId } }: { user: TokenPayload },
    @Query() params: FindExpensesDto,
  ) {
    return this.expensesService.findAllByUserIdPaginated(userId, params);
  }

  @Patch(':id')
  async update(
    @Request() { user: { userId } }: { user: TokenPayload },
    @Param('id') id: string,
    @Body() updateExpenseDto: UpdateExpenseDto,
  ) {
    const { categoryId } = updateExpenseDto;

    if (categoryId) {
      await this.throwIfCategoryNotFound(userId, categoryId);
    }

    await this.throwIfExpenseNotFound(userId, id);

    return this.expensesService.update(id, updateExpenseDto, userId);
  }

  @Delete(':id')
  async remove(
    @Request() { user: { userId } }: { user: TokenPayload },
    @Param('id') id: string,
  ) {
    await this.throwIfExpenseNotFound(userId, id);

    return this.expensesService.remove(id, userId);
  }
}
