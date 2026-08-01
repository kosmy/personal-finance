import { Injectable } from '@nestjs/common';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CategoriesService {
  constructor(private readonly prismaService: PrismaService) {}
  create(userId: string, { name }: CreateCategoryDto) {
    return this.prismaService.category.create({
      data: {
        userId,
        name,
      },
    });
  }

  update(id: string, data: UpdateCategoryDto) {
    return this.prismaService.category.update({
      where: {
        id,
      },
      data,
    });
  }

  remove(id: string) {
    return this.prismaService.category.delete({
      where: {
        id,
      },
    });
  }

  findByUserIdAndName(userId: string, name: string) {
    return this.prismaService.category.findFirst({
      where: {
        userId,
        name,
      },
    });
  }

  findByUserIdAndId(userId: string, id: string) {
    return this.prismaService.category.findUnique({
      where: {
        userId,
        id,
      },
    });
  }

  findAll() {
    return this.prismaService.category.findMany();
  }
}
