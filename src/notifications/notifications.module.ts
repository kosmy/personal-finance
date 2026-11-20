import { Module } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { BullModule } from '@nestjs/bullmq';
import { EMAIL_SENDER, NOTIFICATIONS_QUEUE } from './email-sender.interface';
import { NotificationsProcessor } from './notifications.processor';
import { LogEmailSender } from './log-email-sender';

@Module({
  providers: [
    NotificationsService,
    NotificationsProcessor,
    { provide: EMAIL_SENDER, useClass: LogEmailSender },
  ],
  imports: [
    BullModule.registerQueue({
      name: NOTIFICATIONS_QUEUE,
      defaultJobOptions: {
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 1000,
        },
      },
    }),
  ],
  exports: [NotificationsService],
})
export class NotificationsModule {}
