import { OAuth2Client } from 'google-auth-library';
import { google } from 'googleapis';
import { ChannelRepository } from '../../channels/channel.repository.js';
import { ChannelTokens } from '../../channels/channel.entity.js';

const YOUTUBE_SCOPES = [
  'https://www.googleapis.com/auth/youtube.readonly',
  'https://www.googleapis.com/auth/yt-analytics.readonly',
  'https://www.googleapis.com/auth/yt-analytics-monetary.readonly'
];

export interface OAuthConfig {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
}

export class GoogleOAuthService {
  private readonly client: OAuth2Client;
  constructor(private readonly config: OAuthConfig, private readonly channels: ChannelRepository) {
    this.client = new google.auth.OAuth2(config.clientId, config.clientSecret, config.redirectUri);
  }

  generateAuthUrl(state?: string): string {
    return this.client.generateAuthUrl({
      access_type: 'offline',
      prompt: 'consent',
      scope: YOUTUBE_SCOPES,
      state
    });
  }

  async exchangeCode(code: string): Promise<ChannelTokens> {
    const { tokens } = await this.client.getToken(code);
    if (!tokens.access_token || !tokens.refresh_token || !tokens.expiry_date) {
      throw new Error('Missing token data from Google response.');
    }
    return {
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token,
      expiryDate: tokens.expiry_date,
      scope: tokens.scope || YOUTUBE_SCOPES.join(' ')
    };
  }

  async registerChannel(channelId: string, code: string): Promise<void> {
    const channelTokens = await this.exchangeCode(code);
    await this.channels.updateTokens(channelId, channelTokens);
  }

  async refreshTokens(channelId: string): Promise<ChannelTokens> {
    const channel = await this.channels.findById(channelId);
    if (!channel) {
      throw new Error(`Channel ${channelId} not found`);
    }
    const currentTokens = channel.getTokens();
    if (!currentTokens) {
      throw new Error(`Channel ${channelId} has no tokens`);
    }
    this.client.setCredentials({ refresh_token: currentTokens.refreshToken });
    const { credentials } = await this.client.refreshAccessToken();
    if (!credentials.access_token || !credentials.expiry_date) {
      throw new Error('Failed to refresh access token');
    }
    const updatedTokens: ChannelTokens = {
      accessToken: credentials.access_token,
      refreshToken: credentials.refresh_token || currentTokens.refreshToken,
      expiryDate: credentials.expiry_date,
      scope: credentials.scope || currentTokens.scope
    };
    await this.channels.updateTokens(channelId, updatedTokens);
    return updatedTokens;
  }
}

export function getGoogleOAuthService(): GoogleOAuthService {
  const config: OAuthConfig = {
    clientId: process.env.GOOGLE_CLIENT_ID || 'placeholder-client-id',
    clientSecret: process.env.GOOGLE_CLIENT_SECRET || 'placeholder-client-secret',
    redirectUri: process.env.GOOGLE_REDIRECT_URI || 'http://localhost:3000/auth/google/callback'
  };
  const repository = new ChannelRepository();
  return new GoogleOAuthService(config, repository);
}
