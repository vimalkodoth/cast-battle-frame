// lib/agents/news-curator-agent.js
import BaseAgent from './base-agent.js';
import axios from 'axios';

class NewsCuratorAgent extends BaseAgent {
  constructor(apiKey) {
    super('News Curator', 'Content Discovery & Filtering', apiKey);
    this.newsApiKey = process.env.NEWS_API_KEY;
    this.baseUrl = 'https://newsapi.org/v2';
    this.cache = new Map();
    this.cacheTimeout = 5 * 60 * 1000; // 5 minutes
  }

  // Main method: Find the best trending topic for daily battle
  async findDailyBattleTopic() {
    this.logActivity('Starting daily battle topic discovery');
    
    try {
      // Check cache first
      const cacheKey = this.getCacheKey();
      const cached = this.cache.get(cacheKey);
      
      if (cached && this.isCacheValid(cached.timestamp)) {
        this.logActivity('Returning cached topic', { topic: cached.data.title });
        return cached.data;
      }

      // Fetch trending news from multiple sources
      const [worldNews, politicsNews, cryptoNews] = await Promise.all([
        this.fetchWorldNews(),
        this.fetchNewsByCategory('politics', 'us'),
        this.fetchCryptoNews()
      ]);

      // Combine and filter articles
      const allArticles = [...worldNews, ...politicsNews, ...cryptoNews];
      const relevantArticles = this.filterRelevantArticles(allArticles);
      
      // Score and rank articles
      const scoredArticles = relevantArticles.map(article => ({
        ...article,
        score: this.calculateEngagementScore(article)
      }));

      // Get the hottest article
      const hottestArticle = scoredArticles.sort((a, b) => b.score - a.score)[0];
      
      if (!hottestArticle) {
        throw new Error('No relevant articles found');
      }

      // Create curated topic data
      const curatedTopic = {
        id: `curated_${Date.now()}`,
        title: hottestArticle.title,
        description: hottestArticle.description,
        source: hottestArticle.source?.name || 'Unknown',
        url: hottestArticle.url,
        publishedAt: hottestArticle.publishedAt,
        category: this.categorizeArticle(hottestArticle),
        engagementScore: hottestArticle.score,
        relevanceFactors: this.extractRelevanceFactors(hottestArticle),
        articleData: hottestArticle,
        curatedBy: this.name,
        curatedAt: new Date().toISOString()
      };

      // Cache the result
      this.cache.set(cacheKey, {
        data: curatedTopic,
        timestamp: new Date()
      });

      this.logActivity('Successfully curated daily battle topic', {
        title: curatedTopic.title,
        score: curatedTopic.engagementScore,
        category: curatedTopic.category
      });

      return curatedTopic;

    } catch (error) {
      this.logActivity('Error in daily battle topic discovery', { error: error.message });
      throw error;
    }
  }

  // Fetch world news
  async fetchWorldNews() {
    try {
      const response = await axios.get(`${this.baseUrl}/top-headlines`, {
        params: {
          country: 'us',
          pageSize: 20,
          apiKey: this.newsApiKey
        }
      });
      return response.data.articles || [];
    } catch (error) {
      console.error('Error fetching world news:', error);
      return [];
    }
  }

  // Fetch news by category
  async fetchNewsByCategory(category, country = 'us') {
    try {
      const response = await axios.get(`${this.baseUrl}/top-headlines`, {
        params: {
          category,
          country,
          pageSize: 15,
          apiKey: this.newsApiKey
        }
      });
      return response.data.articles || [];
    } catch (error) {
      console.error(`Error fetching ${category} news:`, error);
      return [];
    }
  }

  // Fetch crypto-specific news
  async fetchCryptoNews() {
    try {
      const response = await axios.get(`${this.baseUrl}/everything`, {
        params: {
          q: 'cryptocurrency OR bitcoin OR ethereum OR blockchain OR crypto regulation',
          pageSize: 15,
          sortBy: 'publishedAt',
          apiKey: this.newsApiKey
        }
      });
      return response.data.articles || [];
    } catch (error) {
      console.error('Error fetching crypto news:', error);
      return [];
    }
  }

  // Filter articles for relevance (politics and crypto focus)
  filterRelevantArticles(articles) {
    const relevantKeywords = [
      // Political keywords
      'election', 'president', 'congress', 'senate', 'house', 'democrat', 'republican',
      'policy', 'regulation', 'government', 'federal', 'state', 'local',
      'trump', 'biden', 'harris', 'politics', 'political',
      
      // Crypto keywords
      'crypto', 'bitcoin', 'ethereum', 'blockchain', 'defi', 'nft', 'web3',
      'sec', 'cftc', 'regulation', 'tax', 'stablecoin', 'cbdc',
      
      // Economic keywords
      'economy', 'inflation', 'recession', 'market', 'trading', 'banking',
      'fed', 'federal reserve', 'monetary policy',
      
      // Technology keywords
      'ai', 'artificial intelligence', 'tech', 'technology', 'innovation',
      'privacy', 'surveillance', 'big tech', 'social media'
    ];

    return articles.filter(article => {
      const content = `${article.title} ${article.description || ''}`.toLowerCase();
      return relevantKeywords.some(keyword => content.includes(keyword));
    });
  }

  // Calculate engagement score for articles
  calculateEngagementScore(article) {
    let score = 0;
    const title = article.title?.toLowerCase() || '';
    const description = article.description?.toLowerCase() || '';
    const content = `${title} ${description}`;
    
    // Source credibility (40 points max)
    const credibleSources = [
      'reuters', 'ap', 'bbc', 'cnn', 'fox news', 'nbc', 'abc', 'cbs',
      'washington post', 'new york times', 'wall street journal', 'bloomberg',
      'politico', 'axios', 'techcrunch', 'coindesk', 'cointelegraph'
    ];
    
    if (credibleSources.some(source => 
      article.source?.name?.toLowerCase().includes(source))) {
      score += 40;
    }

    // Engagement keywords (30 points max)
    const engagementKeywords = {
      'breaking': 30, 'urgent': 25, 'major': 20, 'historic': 25,
      'significant': 15, 'exclusive': 20, 'developing': 15
    };
    
    Object.entries(engagementKeywords).forEach(([keyword, points]) => {
      if (content.includes(keyword)) score += points;
    });

    // Topic relevance (30 points max)
    const topicKeywords = {
      'election': 40, 'president': 35, 'crypto': 30, 'bitcoin': 25,
      'economy': 25, 'inflation': 20, 'war': 35, 'conflict': 30,
      'climate': 20, 'environment': 15, 'ai': 25, 'tech': 15
    };
    
    Object.entries(topicKeywords).forEach(([keyword, points]) => {
      if (content.includes(keyword)) score += points;
    });

    // Recency bonus (10 points max)
    const publishedAt = new Date(article.publishedAt);
    const hoursAgo = (Date.now() - publishedAt.getTime()) / (1000 * 60 * 60);
    
    if (hoursAgo < 1) score += 10;
    else if (hoursAgo < 6) score += 8;
    else if (hoursAgo < 12) score += 5;
    else if (hoursAgo < 24) score += 2;
    
    return Math.min(score, 100); // Cap at 100
  }

  // Categorize article based on content
  categorizeArticle(article) {
    const content = `${article.title} ${article.description || ''}`.toLowerCase();
    
    if (content.includes('crypto') || content.includes('bitcoin') || content.includes('blockchain')) {
      return 'crypto';
    }
    if (content.includes('election') || content.includes('president') || content.includes('congress')) {
      return 'politics';
    }
    if (content.includes('economy') || content.includes('inflation') || content.includes('market')) {
      return 'economy';
    }
    if (content.includes('ai') || content.includes('tech') || content.includes('technology')) {
      return 'technology';
    }
    if (content.includes('climate') || content.includes('environment')) {
      return 'environment';
    }
    
    return 'general';
  }

  // Extract relevance factors for transparency
  extractRelevanceFactors(article) {
    const content = `${article.title} ${article.description || ''}`.toLowerCase();
    const factors = [];

    if (content.includes('breaking')) factors.push('breaking_news');
    if (content.includes('election')) factors.push('political_relevance');
    if (content.includes('crypto')) factors.push('crypto_relevance');
    if (content.includes('economy')) factors.push('economic_impact');
    if (content.includes('regulation')) factors.push('policy_relevance');
    if (content.includes('ai')) factors.push('tech_relevance');

    return factors;
  }

  // Cache management
  getCacheKey() {
    const now = new Date();
    const utcHour = now.getUTCHours();
    const utcDay = now.getUTCDate();
    return `daily_topic_${utcDay}_${Math.floor(utcHour / 12)}`;
  }

  isCacheValid(timestamp) {
    const now = new Date();
    const cacheAge = now.getTime() - timestamp.getTime();
    return cacheAge < this.cacheTimeout;
  }
}

export default NewsCuratorAgent;
