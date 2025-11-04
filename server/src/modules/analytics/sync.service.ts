import cron from 'node-cron';
import PQueue from 'p-queue';
import { ChannelRepository } from '../channels/channel.repository.js';
import { AnalyticsService } from './analytics.service.js';

export interface SyncJobOptions {
  schedule: string;
  concurrency?: number;
}

export class AnalyticsSyncService {
  private queue: PQueue;
  private scheduledTask?: cron.ScheduledTask;

  constructor(
    private readonly channels: ChannelRepository,
    private readonly analytics: AnalyticsService,
    options: SyncJobOptions = { schedule: '0 3 * * *', concurrency: 2 }
  ) {
    this.queue = new PQueue({ concurrency: options.concurrency ?? 2 });
    this.schedule(options.schedule);
  }

  private schedule(cronExpression: string) {
    if (this.scheduledTask) {
      this.scheduledTask.stop();
    }
    this.scheduledTask = cron.schedule(cronExpression, () => {
      this.enqueueAllChannels();
    });
  }

  async enqueueAllChannels(date = new Date().toISOString().slice(0, 10)) {
    const channels = await this.channels.findAll();
    for (const channel of channels) {
      await this.queue.add(async () => {
        await this.analytics.collectChannelStats(channel.id, date);
        await this.analytics.collectVideoStats(channel.id, date);
        await this.analytics.collectAudienceStats(channel.id, date);
      });
    }
  }

  async runNow(channelId: string, date?: string) {
    const targetDate = date ?? new Date().toISOString().slice(0, 10);
    await this.queue.add(async () => {
      await this.analytics.collectChannelStats(channelId, targetDate);
      await this.analytics.collectVideoStats(channelId, targetDate);
      await this.analytics.collectAudienceStats(channelId, targetDate);
    });
  }
}
