import battleService from '../../../lib/battle-service';

export default async function handler(req, res) {
  try {
    if (req.method === 'POST') {
      const body = req.body;
      const { untrustedData } = body;
      
      if (!untrustedData) {
        return res.status(400).json({ error: 'Invalid request' });
      }
      
      const { fid, buttonIndex } = untrustedData;
      const battle = battleService.getCurrentBattle();
      
      if (!battle || !battle.debatePoints) {
        return createErrorFrame(req, res, "No debate points available for this battle.");
      }
      
      if (buttonIndex === 1) {
        // Show debate points
        return createDebatePointsFrame(req, res, battle);
      } else if (buttonIndex === 2) {
        // Back to battle
        return createBattleAnnouncementFrame(req, res, battle);
      }
      
      return res.status(400).json({ error: 'Invalid button' });
    } else {
      res.setHeader('Allow', ['POST']);
      res.status(405).json({ error: `Method ${req.method} Not Allowed` });
    }
  } catch (error) {
    console.error('Error handling debate points:', error);
    res.status(500).json({ error: 'Error processing request' });
  }
}

function createDebatePointsFrame(req, res, battle) {
  const debatePoints = battle.debatePoints;
  const topics = Object.keys(debatePoints);
  
  if (topics.length < 2) {
    return createErrorFrame(req, res, "Not enough debate points available.");
  }
  
  const topic1 = topics[0];
  const topic2 = topics[1];
  const points1 = debatePoints[topic1].slice(0, 3); // Show top 3 points
  const points2 = debatePoints[topic2].slice(0, 3);
  
  const frameHtml = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta property="fc:frame" content="vNext" />
        <meta property="fc:frame:image" content="${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/api/frame/image/debate-points?topic1=${encodeURIComponent(topic1)}&topic2=${encodeURIComponent(topic2)}&points1=${encodeURIComponent(JSON.stringify(points1))}&points2=${encodeURIComponent(JSON.stringify(points2))}" />
        <meta property="fc:frame:button:1" content="Support ${topic1}" />
        <meta property="fc:frame:button:2" content="Support ${topic2}" />
        <meta property="fc:frame:button:3" content="Back to Battle" />
        <meta property="fc:frame:button:4" content="Join Battle" />
        <meta property="fc:frame:post_url" content="${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/api/frame/join-battle" />
        <meta property="og:title" content="Debate Points: ${battle.topic}" />
        <meta property="og:description" content="See the key arguments for both sides" />
      </head>
      <body>
        <h1>Debate Points: ${battle.topic}</h1>
        <h2>${topic1}</h2>
        <ul>
          ${points1.map(point => `<li>${point}</li>`).join('')}
        </ul>
        <h2>${topic2}</h2>
        <ul>
          ${points2.map(point => `<li>${point}</li>`).join('')}
        </ul>
      </body>
    </html>
  `;
  
  res.setHeader('Content-Type', 'text/html');
  res.status(200).send(frameHtml);
}

function createBattleAnnouncementFrame(req, res, battle) {
  const frameHtml = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta property="fc:frame" content="vNext" />
        <meta property="fc:frame:image" content="${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/api/frame/image/battle-announcement?topic=${encodeURIComponent(battle.topic)}&source=${encodeURIComponent(battle.source)}&category=${battle.category}" />
        <meta property="fc:frame:button:1" content="Join Battle (50 BATTLE)" />
        <meta property="fc:frame:button:2" content="View Debate Points" />
        <meta property="fc:frame:post_url" content="${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/api/frame/join-battle" />
        <meta property="og:title" content="Cast Battle: ${battle.topic}" />
        <meta property="og:description" content="Join the daily cast battle and win BATTLE tokens!" />
      </head>
      <body>
        <h1>Cast Battle: ${battle.topic}</h1>
        <p>Source: ${battle.source}</p>
        <p>Category: ${battle.category}</p>
      </body>
    </html>
  `;
  
  res.setHeader('Content-Type', 'text/html');
  res.status(200).send(frameHtml);
}

function createErrorFrame(req, res, message) {
  const frameHtml = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta property="fc:frame" content="vNext" />
        <meta property="fc:frame:image" content="${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/api/frame/image/error?message=${encodeURIComponent(message)}" />
        <meta property="fc:frame:button:1" content="Try Again" />
        <meta property="fc:frame:post_url" content="${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/api/frame/battle-announcement" />
        <meta property="og:title" content="Error" />
        <meta property="og:description" content="${message}" />
      </head>
      <body>
        <h1>Error</h1>
        <p>${message}</p>
      </body>
    </html>
  `;
  
  res.setHeader('Content-Type', 'text/html');
  res.status(200).send(frameHtml);
}
