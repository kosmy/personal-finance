import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post,
  Request,
} from '@nestjs/common';
import { SubscriptionsService } from './subscriptions.service';
import { CreateSubscriptionDto } from './dto/create-subscription.dto';
import { UpdateSubscriptionDto } from './dto/update-subscription.dto';
import { TokenPayload } from '../auth/strategies/jwt.strategy';
import { CategoriesService } from '../categories/categories.service';
import { Status } from '../../generated/prisma/enums';
import { ALLOWED_STATUS_MAP } from './subscription-status.constants';

@Controller('subscriptions')
export class SubscriptionsController {
  constructor(
    private readonly subscriptionsService: SubscriptionsService,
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

  async throwIfSubscriptionNotFound(userId: string, id: string) {
    const isExisting = Boolean(
      await this.subscriptionsService.findOneByUserIdAndId(userId, id),
    );

    if (!isExisting) {
      throw new BadRequestException('Subscription not found');
    }
  }

  async checkStatus(status: Status, userId: string, id: string) {
    const allowedStatuses = ALLOWED_STATUS_MAP[status];

    const subscription = await this.subscriptionsService.findOneByUserIdAndId(
      userId,
      id,
    );

    if (!subscription) {
      throw new NotFoundException();
    }

    const isAllowed = allowedStatuses.includes(subscription.status);

    if (!isAllowed) {
      throw new BadRequestException('Invalid status');
    }
  }

  @Post()
  async create(
    @Request() { user: { userId } }: { user: TokenPayload },
    @Body() data: CreateSubscriptionDto,
  ) {
    await this.throwIfCategoryNotFound(userId, data.categoryId);

    return this.subscriptionsService.create(userId, data);
  }

  @Get()
  findAll(@Request() { user: { userId } }: { user: TokenPayload }) {
    return this.subscriptionsService.findAllByUserId(userId);
  }

  @Get(':id')
  async findOne(
    @Request() { user: { userId } }: { user: TokenPayload },
    @Param('id') id: string,
  ) {
    await this.throwIfSubscriptionNotFound(userId, id);

    return this.subscriptionsService.findOneByUserIdAndId(userId, id);
  }

  @Patch(':id')
  async update(
    @Request() { user: { userId } }: { user: TokenPayload },
    @Param('id') id: string,
    @Body() data: UpdateSubscriptionDto,
  ) {
    const { categoryId } = data;

    await this.throwIfSubscriptionNotFound(userId, id);

    if (categoryId) {
      await this.throwIfCategoryNotFound(userId, categoryId);
    }

    return this.subscriptionsService.update(id, data, userId);
  }

  @Delete(':id')
  async remove(
    @Request() { user: { userId } }: { user: TokenPayload },
    @Param('id') id: string,
  ) {
    await this.throwIfSubscriptionNotFound(userId, id);

    return this.subscriptionsService.remove(id, userId);
  }

  @Post(':id/cancel')
  async cancel(
    @Request() { user: { userId } }: { user: TokenPayload },
    @Param('id') id: string,
  ) {
    await this.throwIfSubscriptionNotFound(userId, id);

    await this.checkStatus('CANCELLED', userId, id);

    return this.subscriptionsService.cancel(id, userId);
  }

  @Post(':id/resume')
  async resume(
    @Request() { user: { userId } }: { user: TokenPayload },
    @Param('id') id: string,
  ) {
    await this.throwIfSubscriptionNotFound(userId, id);

    await this.checkStatus('ACTIVE', userId, id);

    return this.subscriptionsService.resume(id, userId);
  }

  @Post(':id/pause')
  async pause(
    @Request() { user: { userId } }: { user: TokenPayload },
    @Param('id') id: string,
  ) {
    await this.throwIfSubscriptionNotFound(userId, id);

    await this.checkStatus('PAUSED', userId, id);

    return this.subscriptionsService.pause(id, userId);
  }
}
