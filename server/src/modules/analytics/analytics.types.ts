export interface ChannelStats {
  channelId: string;
  date: string;
  views: number;
  subscribers: number;
  estimatedRevenue: number;
}

export interface VideoStats {
  channelId: string;
  videoId: string;
  date: string;
  views: number;
  likes: number;
  comments: number;
  watchTime: number;
}

export interface AudienceStats {
  channelId: string;
  date: string;
  country: string;
  ageRange: string;
  viewerPercentage: number;
}
