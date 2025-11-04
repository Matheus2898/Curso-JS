import { promises as fs } from 'fs';
import path from 'path';
import { AudienceStats, ChannelStats, VideoStats } from './analytics.types.js';

const BASE_PATH = path.resolve('server/data');
const CHANNEL_STATS_PATH = path.join(BASE_PATH, 'channel_stats.json');
const VIDEO_STATS_PATH = path.join(BASE_PATH, 'video_stats.json');
const AUDIENCE_STATS_PATH = path.join(BASE_PATH, 'audience_stats.json');

async function ensureFiles(): Promise<void> {
  await fs.mkdir(BASE_PATH, { recursive: true });
  const defaults: Record<string, string> = {
    [CHANNEL_STATS_PATH]: '[]',
    [VIDEO_STATS_PATH]: '[]',
    [AUDIENCE_STATS_PATH]: '[]'
  };
  for (const [file, value] of Object.entries(defaults)) {
    try {
      await fs.access(file);
    } catch {
      await fs.writeFile(file, value, 'utf8');
    }
  }
}

async function readJson<T>(filePath: string): Promise<T[]> {
  await ensureFiles();
  const raw = await fs.readFile(filePath, 'utf8');
  return JSON.parse(raw) as T[];
}

async function writeJson(filePath: string, data: any[]): Promise<void> {
  await ensureFiles();
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf8');
}

export class AnalyticsRepository {
  async saveChannelStats(stats: ChannelStats[]): Promise<void> {
    const existing = await readJson<ChannelStats>(CHANNEL_STATS_PATH);
    await writeJson(CHANNEL_STATS_PATH, [...existing, ...stats]);
  }

  async saveVideoStats(stats: VideoStats[]): Promise<void> {
    const existing = await readJson<VideoStats>(VIDEO_STATS_PATH);
    await writeJson(VIDEO_STATS_PATH, [...existing, ...stats]);
  }

  async saveAudienceStats(stats: AudienceStats[]): Promise<void> {
    const existing = await readJson<AudienceStats>(AUDIENCE_STATS_PATH);
    await writeJson(AUDIENCE_STATS_PATH, [...existing, ...stats]);
  }

  async listChannelStats(channelId: string): Promise<ChannelStats[]> {
    const stats = await readJson<ChannelStats>(CHANNEL_STATS_PATH);
    return stats.filter((item) => item.channelId === channelId);
  }

  async listVideoStats(channelId: string): Promise<VideoStats[]> {
    const stats = await readJson<VideoStats>(VIDEO_STATS_PATH);
    return stats.filter((item) => item.channelId === channelId);
  }

  async listAudienceStats(channelId: string): Promise<AudienceStats[]> {
    const stats = await readJson<AudienceStats>(AUDIENCE_STATS_PATH);
    return stats.filter((item) => item.channelId === channelId);
  }
}
