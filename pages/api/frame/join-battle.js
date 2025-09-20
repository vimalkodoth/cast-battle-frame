export default async function handler(req, res) {
  try {
    if (req.method === 'POST') {
      const body = req.body;
      const { untrustedData } = body;
      
      if (!untrustedData) {
        return res.status(400).json({ error: 'Invalid request' });
      }
      
      const { fid, buttonIndex } = untrustedData;
      const battleId = `battle_${Date.now()}`;
      
      if (buttonIndex === 1) {
        // Join Battle button clicked
        return createJoinBattleFrame(req, res, fid, battleId);
      } else if (buttonIndex === 2) {
        // View Leaderboard button clicked
        return createLeaderboardFrame(req, res);
      }
      
      return res.status(400).json({ error: 'Invalid button' });
    } else {
      res.setHeader('Allow', ['POST']);
      res.status(405).json({ error: `Method ${req.method} Not Allowed` });
    }
  } catch (error) {
    console.error('Error handling join battle:', error);
    res.status(500).json({ error: 'Error processing request' });
  }
}

function createJoinBattleFrame(req, res, fid, battleId) {
  const frameHtml = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta property="fc:frame" content="vNext" />
        <meta property="fc:frame:image" content="${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/api/frame/image/join-battle?fid=${fid}&battleId=${battleId}" />
        <meta property="fc:frame:input:text" content="Write your cast on: AI vs Human Creativity" />
        <meta property="fc:frame:button:1" content="Submit Cast" />
        <meta property="fc:frame:button:2" content="Check Balance" />
        <meta property="fc:frame:post_url" content="${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/api/frame/submit-cast" />
        <meta property="og:title" content="Join Cast Battle" />
        <meta property="og:description" content="Submit your cast and compete for BATTLE tokens!" />
      </head>
      <body>
        <h1>Join Cast Battle</h1>
        <p>Battle ID: ${battleId}</p>
        <p>User FID: ${fid}</p>
      </body>
    </html>
  `;
  
  res.setHeader('Content-Type', 'text/html');
  res.status(200).send(frameHtml);
}

function createLeaderboardFrame(req, res) {
  const frameHtml = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta property="fc:frame" content="vNext" />
        <meta property="fc:frame:image" content="${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/api/frame/image/leaderboard" />
        <meta property="fc:frame:button:1" content="Back to Battle" />
        <meta property="fc:frame:button:2" content="View Stats" />
        <meta property="fc:frame:post_url" content="${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/api/frame/battle-announcement" />
        <meta property="og:title" content="Cast Battle Leaderboard" />
        <meta property="og:description" content="Top performers in Cast Battles" />
      </head>
      <body>
        <h1>Cast Battle Leaderboard</h1>
        <p>Top performers this week</p>
      </body>
    </html>
  `;
  
  res.setHeader('Content-Type', 'text/html');
  res.status(200).send(frameHtml);
}
