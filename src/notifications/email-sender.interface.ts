export interface EmailSenderInterface {
  sendEmail(to: string, subject: string, body: string): Promise<void>;
}

export const EMAIL_SENDER = 'EMAIL_SENDER';

export const NOTIFICATIONS_QUEUE = 'notifications-queue';
