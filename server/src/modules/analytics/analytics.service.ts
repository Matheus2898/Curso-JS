import { google } from 'googleapis';
import { ChannelRepository } from '../channels/channel.repository.js';
import { AnalyticsRepository } from './analytics.repository.js';
import { AudienceStats, ChannelStats, VideoStats } from './analytics.types.js';

export class AnalyticsService {
  private youtubeAnalytics = google.youtubeAnalytics('v2');
  private youtube = google.youtube('v3');

  constructor(
    private readonly channels: ChannelRepository,
    private readonly repository: AnalyticsRepository
  ) {}

  private async withAuthClient(channelId: string) {
    const channel = await this.channels.findById(channelId);
    if (!channel) {
      throw new Error(`Channel ${channelId} not found`);
    }
    const tokens = channel.getTokens();
    if (!tokens) {
      throw new Error(`Channel ${channelId} missing OAuth tokens`);
    }
    const auth = new google.auth.OAuth2();
    auth.setCredentials({
      access_token: tokens.accessToken,
      refresh_token: tokens.refreshToken,
      scope: tokens.scope,
      expiry_date: tokens.expiryDate
    });
    google.options({ auth });
    return { auth, tokens };
  }

  async collectChannelStats(channelId: string, date: string): Promise<void> {
    await this.withAuthClient(channelId);
    const { data } = await this.youtubeAnalytics.reports.query({
      ids: `channel==${channelId}`,
      startDate: date,
      endDate: date,
      metrics: 'views,subscribersGained,estimatedRevenue'
    });
    const rows = data.rows || [];
    const stats: ChannelStats[] = rows.map((row) => ({
      channelId,
      date,
      views: row[0] ?? 0,
      subscribers: row[1] ?? 0,
      estimatedRevenue: row[2] ?? 0
    }));
    await this.repository.saveChannelStats(stats);
  }

  async collectVideoStats(channelId: string, date: string): Promise<void> {
    await this.withAuthClient(channelId);
    const { data } = await this.youtubeAnalytics.reports.query({
      ids: `channel==${channelId}`,
      startDate: date,
      endDate: date,
      metrics: 'views,likes,comments,estimatedMinutesWatched',
      dimensions: 'video'
    });
    const rows = data.rows || [];
    const stats: VideoStats[] = rows.map((row) => ({
      channelId,
      videoId: row[0],
      date,
      views: row[1] ?? 0,
      likes: row[2] ?? 0,
      comments: row[3] ?? 0,
      watchTime: row[4] ?? 0
    }));
    await this.repository.saveVideoStats(stats);
  }

  async collectAudienceStats(channelId: string, date: string): Promise<void> {
    await this.withAuthClient(channelId);
    const { data } = await this.youtubeAnalytics.reports.query({
      ids: `channel==${channelId}`,
      startDate: date,
      endDate: date,
      metrics: 'viewerPercentage',
      dimensions: 'country,ageGroup'
    });
    const rows = data.rows || [];
    const stats: AudienceStats[] = rows.map((row) => ({
      channelId,
      country: row[0],
      ageRange: row[1],
      date,
      viewerPercentage: row[2] ?? 0
    }));
    await this.repository.saveAudienceStats(stats);
  }

  listChannelStats(channelId: string) {
    return this.repository.listChannelStats(channelId);
  }

  listVideoStats(channelId: string) {
    return this.repository.listVideoStats(channelId);
  }

  listAudienceStats(channelId: string) {
    return this.repository.listAudienceStats(channelId);
  }
}

export function getAnalyticsService(): AnalyticsService {
  const repository = new AnalyticsRepository();
  const channels = new ChannelRepository();
  return new AnalyticsService(channels, repository);
}
