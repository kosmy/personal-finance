import {
  IsDate,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  Matches,
} from 'class-validator';
import { Currency } from '../../../generated/prisma/enums';
import { Type } from 'class-transformer';

export const AMOUNT_REGEX = /^\d{1,10}(\.\d{1,2})?$/;

export class CreateExpenseDto {
  @IsNotEmpty()
  name: string;

  @IsOptional()
  description: string;

  @Matches(AMOUNT_REGEX, {
    message:
      'amount must have up to 10 digits before and 2 digits after decimal point',
  })
  amount: string;

  @IsNotEmpty()
  @IsEnum(Currency)
  currency: Currency;

  @IsNotEmpty()
  categoryId: string;

  @Type(() => Date)
  @IsDate()
  expendedAt: Date;
}
