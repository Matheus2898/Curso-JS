import express, { Request, Response } from 'express';
import { ApolloServer, gql } from 'apollo-server-express';
import { AnalyticsService, getAnalyticsService } from './analytics.service.js';
import { AnalyticsSyncService } from './sync.service.js';
import { ChannelRepository } from '../channels/channel.repository.js';

/**
 * REST e GraphQL para métricas normalizadas.
 *
 * Endpoints REST:
 * - GET /analytics/channels/:channelId/stats -> ChannelStats[]
 * - GET /analytics/channels/:channelId/videos -> VideoStats[]
 * - GET /analytics/channels/:channelId/audience -> AudienceStats[]
 * - POST /analytics/channels/:channelId/sync { date?: string } -> agenda coleta imediata
 *
 * GraphQL (/graphql):
 * - query { channelStats(channelId), videoStats(channelId), audienceStats(channelId) }
 * - mutation { triggerSync(channelId, date?) }
 */
export class AnalyticsController {
  public readonly router = express.Router();
  private readonly graphqlServer: ApolloServer;

  constructor(
    private readonly analytics: AnalyticsService,
    private readonly syncService: AnalyticsSyncService
  ) {
    this.router.get('/channels/:channelId/stats', this.getChannelStats);
    this.router.get('/channels/:channelId/videos', this.getVideoStats);
    this.router.get('/channels/:channelId/audience', this.getAudienceStats);
    this.router.post('/channels/:channelId/sync', this.syncChannelNow);

    const typeDefs = gql`
      type ChannelStats {
        channelId: ID!
        date: String!
        views: Float!
        subscribers: Float!
        estimatedRevenue: Float!
      }

      type VideoStats {
        channelId: ID!
        videoId: ID!
        date: String!
        views: Float!
        likes: Float!
        comments: Float!
        watchTime: Float!
      }

      type AudienceStats {
        channelId: ID!
        date: String!
        country: String!
        ageRange: String!
        viewerPercentage: Float!
      }

      type Query {
        channelStats(channelId: ID!): [ChannelStats!]!
        videoStats(channelId: ID!): [VideoStats!]!
        audienceStats(channelId: ID!): [AudienceStats!]!
      }

      type Mutation {
        triggerSync(channelId: ID!, date: String): Boolean!
      }
    `;

    const resolvers = {
      Query: {
        channelStats: (_: any, { channelId }: { channelId: string }) =>
          this.analytics.listChannelStats(channelId),
        videoStats: (_: any, { channelId }: { channelId: string }) =>
          this.analytics.listVideoStats(channelId),
        audienceStats: (_: any, { channelId }: { channelId: string }) =>
          this.analytics.listAudienceStats(channelId)
      },
      Mutation: {
        triggerSync: async (
          _: any,
          { channelId, date }: { channelId: string; date?: string }
        ) => {
          await this.syncService.runNow(channelId, date);
          return true;
        }
      }
    };

    this.graphqlServer = new ApolloServer({ typeDefs, resolvers });
  }

  async init(app: express.Application) {
    await this.graphqlServer.start();
    this.graphqlServer.applyMiddleware({ app, path: '/graphql' });
    app.use('/analytics', this.router);
  }

  private getChannelStats = async (req: Request, res: Response) => {
    const stats = await this.analytics.listChannelStats(req.params.channelId);
    res.json(stats);
  };

  private getVideoStats = async (req: Request, res: Response) => {
    const stats = await this.analytics.listVideoStats(req.params.channelId);
    res.json(stats);
  };

  private getAudienceStats = async (req: Request, res: Response) => {
    const stats = await this.analytics.listAudienceStats(req.params.channelId);
    res.json(stats);
  };

  private syncChannelNow = async (req: Request, res: Response) => {
    const { date } = req.body ?? {};
    await this.syncService.runNow(req.params.channelId, date);
    res.status(202).json({ status: 'scheduled' });
  };
}

export async function initAnalyticsModule(app: express.Application) {
  const channels = new ChannelRepository();
  const analyticsService = getAnalyticsService();
  const syncService = new AnalyticsSyncService(channels, analyticsService);
  const controller = new AnalyticsController(analyticsService, syncService);
  await controller.init(app);
  return controller;
}
