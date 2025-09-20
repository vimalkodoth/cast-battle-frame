export default async function handler(req, res) {
  try {
    const body = req.body;
    const { untrustedData } = body;
    
    if (!untrustedData) {
      return res.status(400).json({ error: 'Invalid request' });
    }
    
    const { fid, buttonIndex } = untrustedData;
    
    if (buttonIndex === 1) {
      // View Other Casts button clicked
      return await createVotingFrame(fid);
    } else if (buttonIndex === 2) {
      // Share Battle button clicked
      return await createShareFrame(fid);
    }
    
    return res.status(400).json({ error: 'Invalid button' });
  } catch (error) {
    console.error('Error handling vote:', error);
    return res.status(500).json({ error: 'Error processing request' });
  }
}

async function createVotingFrame(fid) {
  try {
    // Get current battle casts (you'll need to implement this)
    const battleCasts = await getCurrentBattleCasts();
    
    if (battleCasts.length < 2) {
      return createErrorFrame("Not enough casts to vote yet. Check back later!");
    }
    
    // Select two random casts for voting
    const castA = battleCasts[0];
    const castB = battleCasts[1];
    
    const frameHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta property="fc:frame" content="vNext" />
          <meta property="fc:frame:image" content="${process.env.NEXT_PUBLIC_API_URL}/api/frame/image/voting?castA=${encodeURIComponent(castA.text)}&castB=${encodeURIComponent(castB.text)}" />
          <meta property="fc:frame:button:1" content="Vote Cast A" />
          <meta property="fc:frame:button:2" content="Vote Cast B" />
          <meta property="fc:frame:post_url" content="${process.env.NEXT_PUBLIC_API_URL}/api/frame/submit-vote" />
          <meta property="og:title" content="Vote for Best Cast" />
          <meta property="og:description" content="Choose the best cast in this battle!" />
        </head>
        <body>
          <h1>Vote for Best Cast</h1>
          <p>Cast A: "${castA.text}"</p>
          <p>Cast B: "${castB.text}"</p>
        </body>
      </html>
    `;
    
    return new NextResponse(frameHtml, {
      headers: {
        'Content-Type': 'text/html',
      },
    });
  } catch (error) {
    console.error('Error creating voting frame:', error);
    return createErrorFrame("Failed to load voting options. Please try again.");
  }
}

async function createShareFrame(fid) {
  const frameHtml = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta property="fc:frame" content="vNext" />
        <meta property="fc:frame:image" content="${process.env.NEXT_PUBLIC_API_URL}/api/frame/image/share?fid=${fid}" />
        <meta property="fc:frame:button:1" content="Copy Link" />
        <meta property="fc:frame:button:2" content="Back to Battle" />
        <meta property="fc:frame:post_url" content="${process.env.NEXT_PUBLIC_API_URL}/api/frame/battle-announcement" />
        <meta property="og:title" content="Share Cast Battle" />
        <meta property="og:description" content="Invite friends to join the battle!" />
      </head>
      <body>
        <h1>Share Cast Battle</h1>
        <p>Invite friends to join!</p>
      </body>
    </html>
  `;
  
  return new NextResponse(frameHtml, {
    headers: {
      'Content-Type': 'text/html',
    },
  });
}

function createErrorFrame(message) {
  const frameHtml = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta property="fc:frame" content="vNext" />
        <meta property="fc:frame:image" content="${process.env.NEXT_PUBLIC_API_URL}/api/frame/image/error?message=${encodeURIComponent(message)}" />
        <meta property="fc:frame:button:1" content="Try Again" />
        <meta property="fc:frame:post_url" content="${process.env.NEXT_PUBLIC_API_URL}/api/frame/battle-announcement" />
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

// Helper function to get current battle casts
async function getCurrentBattleCasts() {
  // This is a placeholder - you'll need to implement actual data retrieval
  return [
    { id: 1, text: "AI can generate content, but human creativity comes from experience and emotion...", fid: 123 },
    { id: 2, text: "Human creativity is irreplaceable because it's born from our unique life experiences...", fid: 456 },
    { id: 3, text: "The future is collaborative - AI amplifies human creativity rather than replacing it...", fid: 789 }
  ];
}
