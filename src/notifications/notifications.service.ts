import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { NOTIFICATIONS_QUEUE } from './email-sender.interface';
import { Currency } from '../../generated/prisma/enums';

export type NotificationPayload = {
  email: string;
  name: string;
  amount: string;
  currency: Currency;
  chargesCount: number;
  subscriptionId: string;
  nextBilling: string;
};

@Injectable()
export class NotificationsService {
  constructor(
    @InjectQueue(NOTIFICATIONS_QUEUE)
    private readonly notificationsQueue: Queue,
  ) {}

  async notifySubscriptionCharged(payload: NotificationPayload) {
    await this.notificationsQueue.add('send-email', payload, {
      jobId: `charged-${payload.subscriptionId}-${payload.nextBilling}`,
    });
  }
}
