import express from 'express';
import bodyParser from 'body-parser';
import { initAnalyticsModule } from './modules/analytics/analytics.controller.js';
import { getGoogleOAuthService } from './modules/auth/google/google.oauth.service.js';

async function bootstrap() {
  const app = express();
  app.use(bodyParser.json());

  const oauthService = getGoogleOAuthService();

  app.get('/auth/google', (req, res) => {
    const state = req.query.state?.toString();
    const url = oauthService.generateAuthUrl(state);
    res.json({ url });
  });

  app.post('/auth/google/callback', async (req, res) => {
    const { code, channelId } = req.body;
    if (!code || !channelId) {
      res.status(400).json({ message: 'code and channelId are required' });
      return;
    }
    await oauthService.registerChannel(channelId, code);
    res.json({ status: 'connected' });
  });

  await initAnalyticsModule(app);

  const port = process.env.PORT ? Number(process.env.PORT) : 3000;
  app.listen(port, () => {
    console.log(`Analytics service listening on port ${port}`);
  });
}

bootstrap().catch((error) => {
  console.error('Failed to bootstrap server', error);
  process.exit(1);
});
