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
  UseGuards,
} from '@nestjs/common';
import { CategoriesService } from './categories.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { TokenPayload } from '../auth/strategies/jwt.strategy';
import { Roles } from '../auth/decorators/role';
import { Role } from '../../generated/prisma/enums';
import { RolesGuard } from '../auth/guards/roles.guard';

@Controller('categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  async throwIfNotFound(userId: string, id: string) {
    const isExisting = Boolean(
      await this.categoriesService.findByUserIdAndId(userId, id),
    );

    if (!isExisting) {
      throw new BadRequestException('Category not found');
    }
  }

  @Post()
  async createCategory(
    @Request() { user: { userId } }: { user: TokenPayload },
    @Body() { name }: CreateCategoryDto,
  ) {
    const isExisting = Boolean(
      await this.categoriesService.findByUserIdOrGlobalAndName(userId, name),
    );

    if (isExisting) {
      throw new BadRequestException('Category with this name already exists');
    }

    return this.categoriesService.create(userId, { name });
  }

  @Get()
  getAllCategoriesByUserId(
    @Request() { user: { userId } }: { user: TokenPayload },
  ) {
    return this.categoriesService.findAllByUserId(userId);
  }

  @Get(':id')
  async getCategory(
    @Request() { user: { userId } }: { user: TokenPayload },
    @Param('id') id: string,
  ) {
    await this.throwIfNotFound(userId, id);

    return this.categoriesService.findByUserIdAndId(userId, id);
  }

  @Patch(':id')
  async updateCategory(
    @Request() { user: { userId } }: { user: TokenPayload },
    @Param('id') id: string,
    @Body() updateCategoryDto: UpdateCategoryDto,
  ) {
    await this.throwIfNotFound(userId, id);

    return this.categoriesService.update(id, updateCategoryDto, userId);
  }

  @Delete(':id')
  async remove(
    @Request() { user: { userId } }: { user: TokenPayload },
    @Param('id') id: string,
  ) {
    await this.throwIfNotFound(userId, id);

    return this.categoriesService.remove(id, userId);
  }

  @Roles(Role.ADMIN)
  @UseGuards(RolesGuard)
  @Post('system')
  async createSystemCategory(@Body() { name }: CreateCategoryDto) {
    return this.categoriesService.createSystem({ name });
  }
}
