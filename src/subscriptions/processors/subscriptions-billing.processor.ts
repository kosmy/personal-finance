import { Processor, WorkerHost } from '@nestjs/bullmq';
import { PrismaService } from '../../prisma/prisma.service';
import { Job } from 'bullmq';
import { Period } from '../../../generated/prisma/enums';
import { addMonths, addWeeks, addYears } from 'date-fns';

const getBillingDates = (
  nextBilling: Date,
  period: Period,
  interval: number,
): [Array<Date>, Date] => {
  const now = new Date();

  const dates: Array<Date> = [];

  while (nextBilling <= now) {
    if (dates.length === 100) {
      throw new Error('Too many billing dates generated.');
    }

    dates.push(nextBilling);
    nextBilling = getNextBillingDate(nextBilling, period, interval);
  }

  return [dates, nextBilling];
};

const getNextBillingDate = (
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

    if (!subscription || subscription.status !== 'ACTIVE') {
      return;
    }

    const [billingDates, nextBilling] = getBillingDates(
      subscription.nextBilling,
      subscription.period,
      subscription.interval,
    );

    await this.prismaService.$transaction(async (prisma) => {
      await prisma.expense.createMany({
        data: billingDates.map((expendedAt) => ({
          subscriptionId,
          userId: subscription.userId,
          categoryId: subscription.categoryId,
          name: subscription.name,
          amount: subscription.amount,
          currency: subscription.currency,
          expendedAt,
        })),
      });

      await prisma.subscription.update({
        where: {
          id: subscriptionId,
        },
        data: {
          nextBilling,
        },
      });
    });
  }
}
