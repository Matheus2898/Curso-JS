import { EncryptionPayload, getEncryptionService } from '../common/crypto/encryption.service.js';

export interface ChannelTokens {
  accessToken: string;
  refreshToken: string;
  expiryDate: number;
  scope: string;
}

export class Channel {
  public readonly id: string;
  public readonly youtubeChannelId: string;
  public readonly title: string;
  private encryptedTokens?: EncryptionPayload;
  private encryption = getEncryptionService();

  constructor(params: {
    id: string;
    youtubeChannelId: string;
    title: string;
    tokens?: ChannelTokens;
  }) {
    this.id = params.id;
    this.youtubeChannelId = params.youtubeChannelId;
    this.title = params.title;
    if (params.tokens) {
      this.setTokens(params.tokens);
    }
  }

  setTokens(tokens: ChannelTokens): void {
    const payload = JSON.stringify(tokens);
    this.encryptedTokens = this.encryption.encrypt(payload);
  }

  getTokens(): ChannelTokens | undefined {
    if (!this.encryptedTokens) {
      return undefined;
    }
    const payload = this.encryption.decrypt(this.encryptedTokens);
    return JSON.parse(payload) as ChannelTokens;
  }

  toJSON() {
    return {
      id: this.id,
      youtubeChannelId: this.youtubeChannelId,
      title: this.title,
      encryptedTokens: this.encryptedTokens
    };
  }
}
