// lib/news-service.js
import AgentOrchestrator from './agents/agent-orchestrator.js';

class NewsService {
  constructor() {
    this.cache = new Map();
    this.agentOrchestrator = new AgentOrchestrator();
  }

  // Get the hottest single topic for daily battle (using Agent Orchestrator)
  async getDailyBattleTopic() {
    try {
      const cacheKey = this.getCacheKey();
      const cached = this.cache.get(cacheKey);
      
      // Return cached topic if it's still valid (within 12-hour window)
      if (cached && this.isCacheValid(cached.timestamp)) {
        return cached.data;
      }

      // Use Agent Orchestrator to generate daily battle topic
      const workflowResult = await this.agentOrchestrator.generateDailyBattleTopic();
      const aiGeneratedTopic = workflowResult.debateTopic;
      
      // Cache the AI-generated topic
      this.cache.set(cacheKey, {
        data: aiGeneratedTopic,
        timestamp: new Date()
      });

      return aiGeneratedTopic;
    } catch (error) {
      console.error('Error fetching daily battle topic with Agent Orchestrator:', error);
      // Return a simple error topic if AI fails
      return {
        title: "AI Service Temporarily Unavailable",
        description: "We're experiencing technical difficulties. Please try again later.",
        category: "error",
        debatePoints: {
          "Support": ["Technology should be reliable", "Users deserve consistent service"],
          "Oppose": ["Technical issues are normal", "Patience is required for innovation"]
        },
        source: "System",
        generatedBy: "fallback"
      };
    }
  }

  // Generate cache key based on 12-hour UTC windows
  getCacheKey() {
    const now = new Date();
    const utcHour = now.getUTCHours();
    const utcDate = now.toISOString().split('T')[0]; // YYYY-MM-DD
    
    // Determine which 12-hour window we're in
    const window = utcHour < 12 ? 'morning' : 'evening';
    
    return `daily_battle_${utcDate}_${window}`;
  }

  // Check if cache is still valid (within current 12-hour window)
  isCacheValid(timestamp) {
    const now = new Date();
    const cacheTime = new Date(timestamp);
    
    // Check if cache is from the same 12-hour window
    const nowHour = now.getUTCHours();
    const cacheHour = cacheTime.getUTCHours();
    
    const nowWindow = nowHour < 12 ? 'morning' : 'evening';
    const cacheWindow = cacheHour < 12 ? 'morning' : 'evening';
    
    // Same day and same 12-hour window
    return now.toDateString() === cacheTime.toDateString() && nowWindow === cacheWindow;
  }
}

export default NewsService;