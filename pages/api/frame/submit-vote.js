export default async function handler(req, res) {
  try {
    const body = req.body;
    const { untrustedData } = body;
    
    if (!untrustedData) {
      return res.status(400).json({ error: 'Invalid request' });
    }
    
    const { fid, buttonIndex } = untrustedData;
    
    if (buttonIndex === 1) {
      // Vote Cast A
      return await handleVote(fid, 'castA');
    } else if (buttonIndex === 2) {
      // Vote Cast B
      return await handleVote(fid, 'castB');
    }
    
    return res.status(400).json({ error: 'Invalid button' });
  } catch (error) {
    console.error('Error handling vote submission:', error);
    return res.status(500).json({ error: 'Error processing request' });
  }
}

async function handleVote(fid, voteChoice) {
  try {
    // Record the vote (you'll need to implement this)
    const vote = {
      fid: fid,
      choice: voteChoice,
      timestamp: new Date().toISOString(),
      battleId: getCurrentBattleId()
    };
    
    // Here you would save to database
    // await saveVote(vote);
    
    // Distribute voting reward (you'll need to implement this)
    // await distributeVotingReward(fid);
    
    // Create success frame
    const frameHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta property="fc:frame" content="vNext" />
          <meta property="fc:frame:image" content="${process.env.NEXT_PUBLIC_API_URL}/api/frame/image/vote-success?fid=${fid}&choice=${voteChoice}" />
          <meta property="fc:frame:button:1" content="Vote Again" />
          <meta property="fc:frame:button:2" content="View Results" />
          <meta property="fc:frame:post_url" content="${process.env.NEXT_PUBLIC_API_URL}/api/frame/vote" />
          <meta property="og:title" content="Vote Recorded!" />
          <meta property="og:description" content="Thanks for voting! You earned 10 BATTLE tokens." />
        </head>
        <body>
          <h1>Vote Recorded!</h1>
          <p>You voted for: ${voteChoice}</p>
          <p>Reward: 10 BATTLE tokens</p>
        </body>
      </html>
    `;
    
    return new NextResponse(frameHtml, {
      headers: {
        'Content-Type': 'text/html',
      },
    });
  } catch (error) {
    console.error('Error processing vote:', error);
    return createErrorFrame("Failed to record vote. Please try again.");
  }
}

function createErrorFrame(message) {
  const frameHtml = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta property="fc:frame" content="vNext" />
        <meta property="fc:frame:image" content="${process.env.NEXT_PUBLIC_API_URL}/api/frame/image/error?message=${encodeURIComponent(message)}" />
        <meta property="fc:frame:button:1" content="Try Again" />
        <meta property="fc:frame:post_url" content="${process.env.NEXT_PUBLIC_API_URL}/api/frame/vote" />
        <meta property="og:title" content="Error" />
        <meta property="og:description" content="${message}" />
      </head>
      <body>
        <h1>Error</h1>
        <p>${message}</p>
      </body>
    </html>
  `;
  
  return new NextResponse(frameHtml, {
    headers: {
      'Content-Type': 'text/html',
    },
  });
}

// Helper function to get current battle ID
function getCurrentBattleId() {
  // This is a placeholder - you might want to use a more sophisticated system
  return `battle_${Math.floor(Date.now() / (24 * 60 * 60 * 1000))}`; // Daily battle
}
