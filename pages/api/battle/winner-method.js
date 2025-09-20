import battleService from '../../../lib/battle-service';

export default async function handler(req, res) {
  try {
    if (req.method === 'GET') {
      // Get current winner method and stats
      const method = battleService.getWinnerMethod();
      const stats = battleService.getWinnerStats();
      
      res.status(200).json({
        success: true,
        currentMethod: method,
        stats: stats
      });
    } else if (req.method === 'POST') {
      // Set winner method
      const { method } = req.body;
      
      if (!method) {
        return res.status(400).json({
          success: false,
          error: 'Winner method is required'
        });
      }
      
      const result = battleService.setWinnerMethod(method);
      
      if (result.success) {
        res.status(200).json({
          success: true,
          message: `Winner method changed to: ${result.description}`,
          method: result.method,
          description: result.description
        });
      } else {
        res.status(400).json({
          success: false,
          error: result.error
        });
      }
    } else {
      res.setHeader('Allow', ['GET', 'POST']);
      res.status(405).json({ error: `Method ${req.method} Not Allowed` });
    }
  } catch (error) {
    console.error('Error in winner-method API:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}
