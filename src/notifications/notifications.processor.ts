import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Inject } from '@nestjs/common';
import {
  EMAIL_SENDER,
  type EmailSenderInterface,
  NOTIFICATIONS_QUEUE,
} from './email-sender.interface';
import { Job } from 'bullmq';
import { NotificationPayload } from './notifications.service';

@Processor(NOTIFICATIONS_QUEUE)
export class NotificationsProcessor extends WorkerHost {
  constructor(
    @Inject(EMAIL_SENDER) private readonly emailSender: EmailSenderInterface,
  ) {
    super();
  }

  async process(job: Job<NotificationPayload>): Promise<void> {
    await this.emailSender.sendEmail(
      job.data.email,
      `${job.data.amount} ${job.data.currency}`,
      `${job.data.name} has been charged ${job.data.amount} ${job.data.currency} for ${job.data.chargesCount} charges.`,
    );
  }
}
