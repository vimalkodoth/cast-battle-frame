export default async function handler(req, res) {
  try {
    if (req.method === 'POST') {
      const body = req.body;
      const { untrustedData } = body;
      
      if (!untrustedData) {
        return res.status(400).json({ error: 'Invalid request' });
      }
      
      const { fid, inputText, buttonIndex } = untrustedData;
      
      if (buttonIndex === 1) {
        // Submit Cast button clicked
        return await handleCastSubmission(req, res, fid, inputText);
      } else if (buttonIndex === 2) {
        // Check Balance button clicked
        return await createBalanceFrame(req, res, fid);
      }
      
      return res.status(400).json({ error: 'Invalid button' });
    } else {
      res.setHeader('Allow', ['POST']);
      res.status(405).json({ error: `Method ${req.method} Not Allowed` });
    }
  } catch (error) {
    console.error('Error handling cast submission:', error);
    res.status(500).json({ error: 'Error processing request' });
  }
}

async function handleCastSubmission(req, res, fid, castText) {
  try {
    // Validate cast text
    if (!castText || castText.length < 10) {
      return createErrorFrame(req, res, "Cast must be at least 10 characters long");
    }
    
    if (castText.length > 280) {
      return createErrorFrame(req, res, "Cast must be 280 characters or less");
    }
    
    // Generate battle ID (you might want to use a more sophisticated system)
    const battleId = `battle_${Math.floor(Date.now() / (24 * 60 * 60 * 1000))}`; // Daily battle
    
    // Store cast submission (you'll need to implement this)
    const castSubmission = {
      fid: fid,
      castText: castText,
      battleId: battleId,
      timestamp: new Date().toISOString(),
      status: 'submitted'
    };
    
    // Here you would save to database
    // await saveCastSubmission(castSubmission);
    
    // Create success frame
    const frameHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta property="fc:frame" content="vNext" />
          <meta property="fc:frame:image" content="${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/api/frame/image/cast-submitted?fid=${fid}&battleId=${battleId}" />
          <meta property="fc:frame:button:1" content="View Other Casts" />
          <meta property="fc:frame:button:2" content="Share Battle" />
          <meta property="fc:frame:post_url" content="${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/api/frame/vote" />
          <meta property="og:title" content="Cast Submitted!" />
          <meta property="og:description" content="Your cast has been submitted to the battle!" />
        </head>
        <body>
          <h1>Cast Submitted!</h1>
          <p>Battle ID: ${battleId}</p>
          <p>Your cast: "${castText}"</p>
        </body>
      </html>
    `;
    
    res.setHeader('Content-Type', 'text/html');
    res.status(200).send(frameHtml);
  } catch (error) {
    console.error('Error submitting cast:', error);
    return createErrorFrame(req, res, "Failed to submit cast. Please try again.");
  }
}

async function createBalanceFrame(req, res, fid) {
  try {
    // Get user's BATTLE token balance (you'll need to implement this)
    const balance = await getUserBattleBalance(fid);
    
    const frameHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta property="fc:frame" content="vNext" />
          <meta property="fc:frame:image" content="${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/api/frame/image/balance?fid=${fid}&balance=${balance}" />
          <meta property="fc:frame:button:1" content="Back to Battle" />
          <meta property="fc:frame:button:2" content="Buy More Tokens" />
          <meta property="fc:frame:post_url" content="${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/api/frame/join-battle" />
          <meta property="og:title" content="Your BATTLE Balance" />
          <meta property="og:description" content="Check your BATTLE token balance" />
        </head>
        <body>
          <h1>Your BATTLE Balance</h1>
          <p>Balance: ${balance} BATTLE</p>
        </body>
      </html>
    `;
    
    res.setHeader('Content-Type', 'text/html');
    res.status(200).send(frameHtml);
  } catch (error) {
    console.error('Error creating balance frame:', error);
    return createErrorFrame(req, res, "Failed to get balance. Please try again.");
  }
}

function createErrorFrame(req, res, message) {
  const frameHtml = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta property="fc:frame" content="vNext" />
        <meta property="fc:frame:image" content="${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/api/frame/image/error?message=${encodeURIComponent(message)}" />
        <meta property="fc:frame:button:1" content="Try Again" />
        <meta property="fc:frame:post_url" content="${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/api/frame/join-battle" />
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

// Helper function to get user's BATTLE balance
async function getUserBattleBalance(fid) {
  // This is a placeholder - you'll need to implement actual token balance checking
  // You might need to map FID to wallet address first
  return "1,250"; // Placeholder balance
}
