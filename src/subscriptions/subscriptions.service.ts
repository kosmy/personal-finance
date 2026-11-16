import { BadRequestException, Injectable, OnModuleInit } from '@nestjs/common';
import { CreateSubscriptionDto } from './dto/create-subscription.dto';
import { UpdateSubscriptionDto } from './dto/update-subscription.dto';
import { PrismaService } from '../prisma/prisma.service';
import { ALLOWED_STATUS_MAP } from './subscription-status.constants';
import { Queue } from 'bullmq';
import { InjectQueue } from '@nestjs/bullmq';

@Injectable()
export class SubscriptionsService implements OnModuleInit {
  constructor(
    private readonly prismaService: PrismaService,
    @InjectQueue('subscriptions-scan') private readonly scanQueue: Queue,
  ) {}

  async onModuleInit() {
    await this.scanQueue.upsertJobScheduler(
      'subscriptions-scan-scheduler',
      { every: 60000 },
      {
        name: 'scan',
      },
    );
  }

  create(userId: string, data: CreateSubscriptionDto) {
    return this.prismaService.subscription.create({
      data: {
        ...data,
        userId,
        billingAnchorDay: data.nextBilling.getUTCDate(),
      },
    });
  }

  findAllByUserId(userId: string) {
    return this.prismaService.subscription.findMany({
      where: {
        userId,
      },
    });
  }

  findOneByUserIdAndId(userId: string, id: string) {
    return this.prismaService.subscription.findUnique({
      where: {
        userId,
        id,
      },
    });
  }

  update(id: string, data: UpdateSubscriptionDto, userId: string) {
    return this.prismaService.subscription.update({
      where: {
        id,
        userId,
      },
      data: {
        ...data,
        ...(data.nextBilling && {
          billingAnchorDay: data.nextBilling.getUTCDate(),
        }),
      },
    });
  }

  remove(id: string, userId: string) {
    return this.prismaService.subscription.delete({
      where: {
        id,
        userId,
      },
    });
  }

  async cancel(id: string, userId: string) {
    const result = await this.prismaService.subscription.updateMany({
      where: {
        id,
        userId,
        status: { in: ALLOWED_STATUS_MAP['CANCELLED'] },
      },
      data: {
        status: 'CANCELLED',
        cancelledAt: new Date(),
      },
    });

    if (result.count !== 1) {
      throw new BadRequestException('Subscription already cancelled');
    }

    return this.findOneByUserIdAndId(userId, id);
  }

  async resume(id: string, userId: string) {
    const result = await this.prismaService.subscription.updateMany({
      where: {
        id,
        userId,
        status: { in: ALLOWED_STATUS_MAP['ACTIVE'] },
      },
      data: {
        status: 'ACTIVE',
        cancelledAt: null,
      },
    });

    if (result.count !== 1) {
      throw new BadRequestException('Subscription already resumed');
    }

    return this.findOneByUserIdAndId(userId, id);
  }

  async pause(id: string, userId: string) {
    const result = await this.prismaService.subscription.updateMany({
      where: {
        id,
        userId,
        status: { in: ALLOWED_STATUS_MAP['PAUSED'] },
      },
      data: {
        status: 'PAUSED',
      },
    });

    if (result.count !== 1) {
      throw new BadRequestException('Subscription already paused');
    }

    return this.findOneByUserIdAndId(userId, id);
  }
}
