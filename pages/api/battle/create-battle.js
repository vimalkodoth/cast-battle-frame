import NewsService from '../../../lib/news-service';
import battleService from '../../../lib/battle-service';

const newsService = new NewsService();

export default async function handler(req, res) {
  try {
    if (req.method === 'POST') {
      const { customTopic } = req.body;
      
      let topic;
      
      if (customTopic) {
        // Use custom topic
        topic = {
          id: `custom_${Date.now()}`,
          title: customTopic,
          description: `${customTopic} - What's your take?`,
          source: 'Custom',
          category: 'custom',
          debatePoints: {
            'Support': ['Supports the idea', 'Has benefits', 'Makes sense'],
            'Oppose': ['Against the idea', 'Has drawbacks', 'Doesn\'t make sense']
          }
        };
      } else {
        // Get the single daily battle topic
        topic = await newsService.getDailyBattleTopic();
      }
      
      if (!topic) {
        throw new Error('No topic available');
      }
      
      // Create battle with the topic
      const battle = battleService.createBattle(topic.title, 24 * 60 * 60 * 1000); // 24 hours
      
      // Store topic information
      battle.topicInfo = topic;
      battle.category = topic.category;
      battle.source = topic.source;
      battle.debatePoints = topic.debatePoints;
      
      res.status(200).json({
        success: true,
        battle: {
          id: battle.id,
          topic: battle.topic,
          topicInfo: battle.topicInfo,
          startTime: battle.startTime,
          endTime: battle.endTime,
          status: battle.status,
          category: battle.category,
          source: battle.source,
          debatePoints: battle.debatePoints,
          articleTitle: topic.articleTitle,
          articleDescription: topic.articleDescription,
          score: topic.score
        },
        message: 'Daily battle created based on hottest world news'
      });
    } else if (req.method === 'GET') {
      // Get the single daily battle topic
      const dailyTopic = await newsService.getDailyBattleTopic();
      
      res.status(200).json({
        success: true,
        topics: [dailyTopic],
        count: 1,
        dailyTopic: dailyTopic,
        message: 'Single daily battle topic based on hottest world news'
      });
    } else {
      res.setHeader('Allow', ['GET', 'POST']);
      res.status(405).json({ error: `Method ${req.method} Not Allowed` });
    }
  } catch (error) {
    console.error('Error in create-battle API:', error);
    res.status(500).json({
      success: false,
      error: error.message,
      topics: [newsService.getFallbackDailyTopic()]
    });
  }
}
