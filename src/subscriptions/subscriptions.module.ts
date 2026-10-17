import { Module } from '@nestjs/common';
import { SubscriptionsService } from './subscriptions.service';
import { SubscriptionsController } from './subscriptions.controller';
import { CategoriesModule } from '../categories/categories.module';
import { BullModule } from '@nestjs/bullmq';

@Module({
  controllers: [SubscriptionsController],
  providers: [SubscriptionsService],
  imports: [
    CategoriesModule,
    BullModule.registerQueue({
      name: 'subscriptions',
    }),
  ],
})
export class SubscriptionsModule {}
