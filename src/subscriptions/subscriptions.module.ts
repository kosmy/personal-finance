import { Module } from '@nestjs/common';
import { SubscriptionsService } from './subscriptions.service';
import { SubscriptionsController } from './subscriptions.controller';
import { CategoriesModule } from '../categories/categories.module';
import { BullModule } from '@nestjs/bullmq';
import { SubscriptionsScanProcessor } from './processors/subscriptions-scan.processor';
import { SubscriptionsBillingProcessor } from './processors/subscriptions-billing.processor';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  controllers: [SubscriptionsController],
  providers: [
    SubscriptionsService,
    SubscriptionsScanProcessor,
    SubscriptionsBillingProcessor,
  ],
  imports: [
    CategoriesModule,
    BullModule.registerQueue(
      {
        name: 'subscriptions-scan',
      },
      {
        name: 'subscriptions-billing',
        defaultJobOptions: {
          attempts: 3,
          backoff: {
            type: 'exponential',
            delay: 1000,
          },
        },
      },
    ),
    NotificationsModule,
  ],
})
export class SubscriptionsModule {}
