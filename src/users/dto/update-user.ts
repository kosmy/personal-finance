import { IsOptional, MinLength } from 'class-validator';

export class UpdateUserDto {
  @MinLength(2)
  @IsOptional()
  name?: string;
}
