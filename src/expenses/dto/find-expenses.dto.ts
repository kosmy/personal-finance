import { Type } from 'class-transformer';
import {
  IsDate,
  IsEnum,
  IsInt,
  IsOptional,
  Matches,
  Max,
  Min,
} from 'class-validator';
import { Currency } from '../../../generated/prisma/enums';
import { AMOUNT_REGEX } from './create-expense.dto';

enum SortOrder {
  ASC = 'asc',
  DESC = 'desc',
}

enum SortField {
  NAME = 'name',
  AMOUNT = 'amount',
  CATEGORY_ID = 'categoryId',
  CURRENCY = 'currency',
  EXPENDED_AT = 'expendedAt',
  CREATED_AT = 'createdAt',
}

export class FindExpensesDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit: number = 10;

  @IsOptional()
  categoryId?: string;

  @IsOptional()
  @IsEnum(Currency)
  currency?: Currency;

  @IsOptional()
  @Matches(AMOUNT_REGEX, {
    message:
      'amount must have up to 10 digits before and 2 digits after decimal point',
  })
  amountMin?: number;

  @IsOptional()
  @Matches(AMOUNT_REGEX, {
    message:
      'amount must have up to 10 digits before and 2 digits after decimal point',
  })
  amountMax?: number;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  dateFrom?: Date;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  dateTo?: Date;

  @IsOptional()
  @IsEnum(SortField)
  sortBy: SortField = SortField.CREATED_AT;

  @IsOptional()
  @IsEnum(SortOrder)
  sortOrder: SortOrder = SortOrder.DESC;
}
