import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Request,
} from '@nestjs/common';
import { CategoriesService } from './categories.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { TokenPayload } from '../auth/strategies/jwt.strategy';

@Controller('categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  throwIfNotFound(userId: string, id: string) {
    const isExisting = Boolean(
      this.categoriesService.findByUserIdAndId(userId, id),
    );

    if (!isExisting) {
      throw new BadRequestException('Category not found');
    }
  }

  @Post()
  createCategory(
    @Request() { user: { userId } }: { user: TokenPayload },
    @Body() { name }: CreateCategoryDto,
  ) {
    const isExisting = Boolean(
      this.categoriesService.findByUserIdAndName(userId, name),
    );

    if (!isExisting) {
      throw new BadRequestException('Category with this name already exists');
    }

    return this.categoriesService.create(userId, { name });
  }

  @Get()
  getAllCategories() {
    return this.categoriesService.findAll();
  }

  @Patch(':id')
  updateCategory(
    @Request() { user: { userId } }: { user: TokenPayload },
    @Param('id') id: string,
    @Body() updateCategoryDto: UpdateCategoryDto,
  ) {
    this.throwIfNotFound(userId, id);

    return this.categoriesService.update(id, updateCategoryDto);
  }

  @Delete(':id')
  remove(
    @Request() { user: { userId } }: { user: TokenPayload },
    @Param('id') id: string,
  ) {
    this.throwIfNotFound(userId, id);

    return this.categoriesService.remove(id);
  }
}
