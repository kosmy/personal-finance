import { Module } from '@nestjs/common';
import { ExpensesService } from './expenses.service';
import { ExpensesController } from './expenses.controller';
import { CategoriesModule } from '../categories/categories.module';

@Module({
  controllers: [ExpensesController],
  providers: [ExpensesService],
  imports: [CategoriesModule],
})
export class ExpensesModule {}
