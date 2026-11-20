import { Injectable, Logger } from '@nestjs/common';
import { EmailSenderInterface } from './email-sender.interface';

@Injectable()
export class LogEmailSender implements EmailSenderInterface {
  logger = new Logger('LogEmailSender');

  constructor() {}

  sendEmail(to: string, subject: string, body: string) {
    this.logger.log(`Sending email to ${to}: ${subject} - ${body}`);

    return Promise.resolve();
  }
}
