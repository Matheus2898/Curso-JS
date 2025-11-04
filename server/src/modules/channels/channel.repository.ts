import { promises as fs } from 'fs';
import path from 'path';
import { Channel, ChannelTokens } from './channel.entity.js';

const STORAGE_PATH = path.resolve('server/data/channels.json');

async function ensureStorage(): Promise<void> {
  await fs.mkdir(path.dirname(STORAGE_PATH), { recursive: true });
  try {
    await fs.access(STORAGE_PATH);
  } catch {
    await fs.writeFile(STORAGE_PATH, '[]', 'utf8');
  }
}

export class ChannelRepository {
  private async load(): Promise<Channel[]> {
    await ensureStorage();
    const raw = await fs.readFile(STORAGE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as ReturnType<Channel['toJSON']>[];
    return parsed.map((item) => {
      const channel = new Channel({
        id: item.id,
        youtubeChannelId: item.youtubeChannelId,
        title: item.title
      });
      (channel as any).encryptedTokens = item.encryptedTokens;
      return channel;
    });
  }

  private async persist(channels: Channel[]): Promise<void> {
    await ensureStorage();
    await fs.writeFile(
      STORAGE_PATH,
      JSON.stringify(channels.map((channel) => channel.toJSON()), null, 2),
      'utf8'
    );
  }

  async findAll(): Promise<Channel[]> {
    return this.load();
  }

  async findById(id: string): Promise<Channel | undefined> {
    const channels = await this.load();
    return channels.find((channel) => channel.id === id);
  }

  async save(channel: Channel): Promise<void> {
    const channels = await this.load();
    const index = channels.findIndex((item) => item.id === channel.id);
    if (index === -1) {
      channels.push(channel);
    } else {
      channels[index] = channel;
    }
    await this.persist(channels);
  }

  async updateTokens(id: string, tokens: ChannelTokens): Promise<Channel> {
    const channel = await this.findById(id);
    if (!channel) {
      throw new Error(`Channel ${id} not found`);
    }
    channel.setTokens(tokens);
    await this.save(channel);
    return channel;
  }
}
