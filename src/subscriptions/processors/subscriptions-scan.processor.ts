import { InjectQueue, Processor, WorkerHost } from '@nestjs/bullmq';
import { PrismaService } from '../../prisma/prisma.service';
import { Queue } from 'bullmq';

@Processor('subscriptions-scan')
export class SubscriptionsScanProcessor extends WorkerHost {
  constructor(
    private readonly prismaService: PrismaService,
    @InjectQueue('subscriptions-billing') private readonly billingQueue: Queue,
  ) {
    super();
  }

  async process() {
    const expiredSubscriptions = await this.prismaService.subscription.findMany(
      {
        where: {
          status: 'ACTIVE',
          nextBilling: { lte: new Date() },
        },
      },
    );

    const jobs = expiredSubscriptions.map((subscription) => ({
      name: 'process-subscription',
      data: { subscriptionId: subscription.id },
      opts: {
        jobId: `sub-${subscription.id}-${subscription.nextBilling.toISOString()}`,
      },
    }));

    await this.billingQueue.addBulk(jobs);
  }
}
