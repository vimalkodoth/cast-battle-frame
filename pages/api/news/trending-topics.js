import NewsService from '../../../lib/news-service';

const newsService = new NewsService();

export default async function handler(req, res) {
  try {
    if (req.method === 'GET') {
      // Get the single daily battle topic
      const dailyTopic = await newsService.getDailyBattleTopic();
      
      res.status(200).json({
        success: true,
        topics: [dailyTopic], // Return as array for compatibility
        count: 1,
        dailyTopic: dailyTopic,
        message: 'Single daily battle topic based on hottest world news'
      });
    } else if (req.method === 'POST') {
      const { query } = req.body;
      
      let topics;
      if (query) {
        topics = await newsService.searchTopics(query);
      } else {
        // Get daily battle topic
        const dailyTopic = await newsService.getDailyBattleTopic();
        topics = [dailyTopic];
      }
      
      res.status(200).json({
        success: true,
        topics: topics,
        count: topics.length,
        query: query || null,
        message: query ? 'Search results' : 'Daily battle topic'
      });
    } else {
      res.setHeader('Allow', ['GET', 'POST']);
      res.status(405).json({ error: `Method ${req.method} Not Allowed` });
    }
  } catch (error) {
    console.error('Error in trending-topics API:', error);
    res.status(500).json({
      success: false,
      error: error.message,
      topics: [newsService.getFallbackDailyTopic()]
    });
  }
}
