import {
  IsDate,
  IsEnum,
  IsInt,
  IsNotEmpty,
  Matches,
  Min,
} from 'class-validator';
import { AMOUNT_REGEX } from '../../expenses/dto/create-expense.dto';
import { Currency, Period } from '../../../generated/prisma/enums';
import { Type } from 'class-transformer';

export class CreateSubscriptionDto {
  @IsNotEmpty()
  name: string;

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

  @IsEnum(Period)
  period: Period;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  interval: number;

  @Type(() => Date)
  @IsDate()
  nextBilling: Date;
}
