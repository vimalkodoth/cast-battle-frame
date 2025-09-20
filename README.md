# Cast Battle Frame 🥊

A Farcaster Frame for daily cast battles with $BATTLE token rewards on Base network, powered by real-time trending news topics.

## Features

- 🥊 Daily cast battles on trending news topics
- 🪙 $BATTLE token rewards for winners and participants
- 📰 Real-time news integration for relevant topics
- 🗳️ Random winner selection (fair for all participants)
- 📱 Mobile-optimized Farcaster Frame experience
- 💰 Base Pay integration for seamless payments
- 🏆 Leaderboards and achievements
- 🔥 Debate points for each topic

## News Integration

### Trending Topics from News API
- **Real-time topics** from NewsAPI.org
- **Automatic categorization** (Technology, Social, Economic, etc.)
- **Debate points** generated for each topic
- **Fallback topics** if news API is unavailable

### Topic Categories
- **Technology**: AI, Crypto, Tech developments
- **Social**: Remote work, Social media, Privacy
- **Economic**: Markets, Economy, Finance
- **Environmental**: Climate, Energy, Sustainability
- **Health**: Healthcare, Mental health, Wellness
- **Education**: Learning, Schools, Online education

## Project Structure

```
cast-battle-frame/
├── contracts/           # Smart contracts
│   └── BattleToken.sol # ERC-20 token contract
├── scripts/            # Deployment scripts
│   ├── deploy.js       # Deploy token contract
│   └── setup-distribution.js # Set up token distribution
├── pages/              # Next.js pages
│   ├── api/            # API routes
│   │   ├── news/       # News API integration
│   │   ├── battle/     # Battle management
│   │   └── frame/      # Frame endpoints
├── lib/                # Utility functions
│   ├── news-service.js # News API service
│   ├── token-service.js # Token management
│   └── battle-service.js # Battle management
└── deployments/        # Deployment info
```

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Environment

```bash
cp env.example .env
# Edit .env with your private key, BaseScan API key, and News API key
```

### 3. Get News API Key

1. Go to [NewsAPI.org](https://newsapi.org/)
2. Sign up for free account
3. Get your API key
4. Add to `.env` file: `NEWS_API_KEY=your_api_key_here`

### 4. Deploy Token Contract

```bash
# Deploy to Base testnet first
npm run deploy:testnet

# Deploy to Base mainnet
npm run deploy:token
```

### 5. Set Up Distribution

```bash
npx hardhat run scripts/setup-distribution.js --network base
```

### 6. Start Development Server

```bash
npm run dev
```

## News API Integration

### Trending Topics Endpoint

```bash
# Get trending topics
GET /api/news/trending-topics?category=technology&country=us

# Response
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

### Battle Creation with News Topics

```bash
# Create battle with trending topic
POST /api/battle/create-battle
{
  "category": "technology",
  "country": "us"
}

# Response
{
  "success": true,
  "battle": {
    "id": "battle_123",
    "topic": "AI vs Human Creativity",
    "topicInfo": { ... },
    "startTime": "2024-01-01T00:00:00Z",
    "endTime": "2024-01-02T00:00:00Z",
    "status": "active",
    "category": "technology",
    "source": "TechCrunch",
    "debatePoints": { ... }
  }
}
```

## Frame Endpoints

### Battle Announcement Frame
```
GET /api/frame/battle-announcement
- Shows current battle with trending topic
- Includes source and category information
- Provides debate points
```

### Debate Points Frame
```
POST /api/frame/debate-points
- Shows key arguments for both sides
- Helps users understand the topic
- Provides context for better casts
```

### Cast Submission Frame
```
POST /api/frame/submit-cast
- Users submit casts on the trending topic
- Random winner selection after 24 hours
- Immediate participation rewards
```

## Token Economics

### $BATTLE Token Distribution

- **Total Supply**: 10,000,000 BATTLE
- **Max Supply**: 50,000,000 BATTLE
- **Rewards Pool**: 40% (4,000,000 BATTLE)
- **Community**: 30% (3,000,000 BATTLE)
- **Team**: 20% (2,000,000 BATTLE)
- **Treasury**: 10% (1,000,000 BATTLE)

### Battle Rewards

- **Winner**: 1,000 BATTLE (random selection)
- **Participation**: 50 BATTLE (all participants)
- **Entry Fee**: 50 BATTLE (net cost: 0 BATTLE)

## News Topic Examples

### Technology Topics
- "AI vs Human Creativity"
- "Crypto vs Traditional Finance"
- "Open Source vs Proprietary Software"

### Social Topics
- "Remote Work vs Office"
- "Social Media vs Real Life"
- "Privacy vs Convenience"

### Economic Topics
- "Bitcoin vs Gold"
- "Stocks vs Crypto"
- "Traditional Banking vs DeFi"

## Development Commands

```bash
# Deploy to testnet
npm run deploy:testnet

# Deploy to mainnet
npm run deploy:token

# Verify contract
npm run verify

# Run tests
npm test

# Start dev server
npm run dev

# Build for production
npm run build
```

## Environment Variables

```bash
# Required
PRIVATE_KEY=your_private_key_here
BASESCAN_API_KEY=your_basescan_api_key_here
NEWS_API_KEY=your_news_api_key_here

# Optional
BATTLE_TOKEN_ADDRESS=
REWARDS_WALLET_ADDRESS=
DATABASE_URL=
```

## Deployment Networks

- **Base Mainnet**: `https://mainnet.base.org`
- **Base Sepolia**: `https://sepolia.base.org`

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

- Discord: [Join our community]
- Twitter: [@CastBattleFrame]
- BaseScan: [View contract]

---

Built with ❤️ for the Farcaster community on Base, powered by real-time news