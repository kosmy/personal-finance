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

  createSystem({ name }: CreateCategoryDto) {
    return this.prismaService.category.create({
      data: {
        name,
      },
    });
  }

  update(id: string, data: UpdateCategoryDto, userId: string) {
    return this.prismaService.category.update({
      where: {
        id,
        userId,
      },
      data,
    });
  }

  remove(id: string, userId: string) {
    return this.prismaService.category.delete({
      where: {
        id,
        userId,
      },
    });
  }

  findByUserIdOrGlobalAndName(userId: string, name: string) {
    return this.prismaService.category.findFirst({
      where: {
        name,
        OR: [{ userId }, { userId: null }],
      },
      orderBy: {
        userId: 'desc',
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

  findByUserIdOrGlobalAndId(userId: string, id: string) {
    return this.prismaService.category.findUnique({
      where: {
        id,
        OR: [{ userId }, { userId: null }],
      },
    });
  }

  findAllByUserId(userId: string) {
    return this.prismaService.category.findMany({
      where: {
        OR: [{ userId }, { userId: null }],
      },
    });
  }
}
