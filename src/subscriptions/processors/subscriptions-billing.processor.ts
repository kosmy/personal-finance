import { Processor, WorkerHost } from '@nestjs/bullmq';
import { PrismaService } from '../../prisma/prisma.service';
import { Job } from 'bullmq';
import { Period } from '../../../generated/prisma/enums';
import { addMonths, addWeeks, addYears } from 'date-fns';

const getBillingDate = (
  currentDate: Date,
  period: Period,
  interval: number,
) => {
  const periodHandler: Record<Period, (date: Date, interval: number) => Date> =
    {
      WEEK: addWeeks,
      MONTH: addMonths,
      YEAR: addYears,
    };

  return periodHandler[period](currentDate, interval);
};

@Processor('subscriptions-billing', { concurrency: 5 })
export class SubscriptionsBillingProcessor extends WorkerHost {
  constructor(private readonly prismaService: PrismaService) {
    super();
  }

  async process(job: Job<{ subscriptionId: string }>) {
    const { subscriptionId } = job.data;

    const subscription = await this.prismaService.subscription.findUnique({
      where: { id: subscriptionId },
    });

    if (!subscription) {
      return;
    }

    await this.prismaService.$transaction(async (prisma) => {
      await prisma.expense.create({
        data: {
          subscriptionId,
          userId: subscription.userId,
          categoryId: subscription.categoryId,
          name: subscription.name,
          amount: subscription.amount,
          currency: subscription.currency,
          expendedAt: subscription.nextBilling,
        },
      });

      await prisma.subscription.update({
        where: {
          id: subscriptionId,
        },
        data: {
          nextBilling: getBillingDate(
            subscription.nextBilling,
            subscription.period,
            subscription.interval,
          ),
        },
      });
    });
  }
}
