import NewsService from '../../../lib/news-service';
import battleService from '../../../lib/battle-service';

const newsService = new NewsService();

export default async function handler(req, res) {
  try {
    if (req.method === 'GET') {
      // Get current battle or create new one
      let battle = battleService.getCurrentBattle();
      
      if (!battle) {
        // Create new battle with daily topic
        const topic = await newsService.getDailyBattleTopic();
        battle = battleService.createBattle(topic.title, 24 * 60 * 60 * 1000);
        battle.topicInfo = topic;
        battle.category = topic.category;
        battle.source = topic.source;
        battle.debatePoints = topic.debatePoints;
      }
      
      // Create Frame HTML
      const frameHtml = `
        <!DOCTYPE html>
        <html>
          <head>
            <meta property="fc:frame" content="vNext" />
            <meta property="fc:frame:image" content="${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/api/frame/image/battle-announcement?topic=${encodeURIComponent(battle.topic)}&source=${encodeURIComponent(battle.source)}&category=${battle.category}" />
            <meta property="fc:frame:button:1" content="Join Battle (50 BATTLE)" />
            <meta property="fc:frame:button:2" content="View Debate Points" />
            <meta property="fc:frame:button:3" content="Change Topic" />
            <meta property="fc:frame:button:4" content="View Leaderboard" />
            <meta property="fc:frame:post_url" content="${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/api/frame/join-battle" />
            <meta property="og:title" content="Cast Battle: ${battle.topic}" />
            <meta property="og:description" content="Join the daily cast battle and win BATTLE tokens! Source: ${battle.source}" />
          </head>
          <body>
            <h1>Cast Battle: ${battle.topic}</h1>
            <p>Source: ${battle.source}</p>
            <p>Category: ${battle.category}</p>
            <p>Battle ID: ${battle.id}</p>
            <p>Ends: ${battle.endTime.toLocaleString()}</p>
          </body>
        </html>
      `;
      
      res.setHeader('Content-Type', 'text/html');
      res.status(200).send(frameHtml);
    } else {
      res.setHeader('Allow', ['GET']);
      res.status(405).json({ error: `Method ${req.method} Not Allowed` });
    }
  } catch (error) {
    console.error('Error creating battle announcement frame:', error);
    res.status(500).json({ error: 'Error creating frame' });
  }
}