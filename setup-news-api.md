# NewsAPI Setup Guide

## Step 1: Get Free API Key

### 1. Go to NewsAPI.org
Visit: https://newsapi.org/

### 2. Sign Up for Free Account
- Click "Get API Key"
- Enter your email
- Verify your email
- You'll get a free API key

### 3. Free Tier Limits
- **1,000 requests per day**
- **All news sources included**
- **Real-time headlines**
- **Multiple countries supported**

## Step 2: Add API Key to Environment

### 1. Copy Environment File
```bash
cp env.example .env
```

### 2. Edit .env File
```bash
# Add your NewsAPI key
NEWS_API_KEY=your_news_api_key_here

# Other required variables
PRIVATE_KEY=your_private_key_here
BASESCAN_API_KEY=your_basescan_api_key_here
```

## Step 3: Test API Integration

### 1. Test API Key
```bash
# Test your API key (replace YOUR_KEY with your actual key)
curl "https://newsapi.org/v2/top-headlines?country=us&apiKey=YOUR_KEY"
```

### 2. Expected Response
```json
{
  "status": "ok",
  "totalResults": 38,
  "articles": [
    {
      "source": {
        "id": "techcrunch",
        "name": "TechCrunch"
      },
      "author": "John Doe",
      "title": "AI Revolution: How Artificial Intelligence is Changing Everything",
      "description": "Artificial intelligence is transforming industries...",
      "url": "https://techcrunch.com/2024/01/01/ai-revolution",
      "publishedAt": "2024-01-01T10:00:00Z"
    }
  ]
}
```

## Step 4: Run Development Server

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Development Server
```bash
npm run dev
```

### 3. Test News Endpoint
```bash
# Test trending topics endpoint
curl "http://localhost:3000/api/news/trending-topics?category=technology"

# Expected response
{
  "success": true,
  "topics": [
    {
      "id": "topic_123",
      "title": "AI vs Human Creativity",
      "description": "AI vs Human Creativity - What's your take?",
      "source": "TechCrunch",
      "category": "technology",
      "debatePoints": {
        "AI": ["AI can generate content faster", "AI doesn't get tired"],
        "Human": ["Humans have emotional intelligence", "Humans understand context"]
      }
    }
  ]
}
```

## Step 5: Test Frame Integration

### 1. Test Battle Announcement Frame
```bash
# Test frame endpoint
curl "http://localhost:3000/api/frame/battle-announcement"

# Expected response: HTML frame with trending topic
```

### 2. Test Battle Creation
```bash
# Create battle with trending topic
curl -X POST "http://localhost:3000/api/battle/create-battle" \
  -H "Content-Type: application/json" \
  -d '{"category": "technology", "country": "us"}'
```

## Step 6: Monitor API Usage

### 1. Check API Usage
- Go to your NewsAPI dashboard
- Monitor daily request count
- You should see ~1 request per day

### 2. Usage Optimization
```javascript
// The system automatically caches topics for 5 minutes
// Only makes 1 API call per battle (24 hours)
// Uses fallback topics if API fails
```

## Troubleshooting

### Common Issues

#### 1. API Key Not Working
```bash
# Check if API key is correct
curl "https://newsapi.org/v2/top-headlines?country=us&apiKey=YOUR_KEY"

# Should return articles, not error
```

#### 2. Rate Limit Exceeded
```bash
# If you hit rate limit, system uses fallback topics
# Check your usage at https://newsapi.org/account
```

#### 3. No Topics Generated
```bash
# Check if news articles contain relevant keywords
# System looks for: AI, Crypto, Tech, Remote Work, etc.
```

### Fallback System
If NewsAPI fails, the system automatically uses built-in topics:
- "AI vs Human Creativity"
- "Crypto vs Traditional Finance"
- "Remote Work vs Office"
- "Social Media vs Real Life"

## Next Steps

### 1. Deploy Token Contract
```bash
# Deploy to Base testnet first
npm run deploy:testnet

# Deploy to Base mainnet
npm run deploy:token
```

### 2. Set Up Distribution
```bash
npx hardhat run scripts/setup-distribution.js --network base
```

### 3. Deploy Frame
```bash
# Deploy to Vercel, Netlify, or your preferred platform
npm run build
```

## Support

- NewsAPI Documentation: https://newsapi.org/docs
- NewsAPI Support: https://newsapi.org/support
- Cast Battle Discord: [Join our community]

---

Your Cast Battle Frame is now powered by real-time news topics! 🎉
