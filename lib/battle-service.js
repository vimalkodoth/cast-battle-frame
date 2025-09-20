// Battle management service
import AgentOrchestrator from './agents/agent-orchestrator.js';

class BattleService {
  constructor() {
    this.battles = new Map();
    this.casts = new Map();
    this.votes = new Map();
    this.users = new Map();
    
    // Initialize Agent Orchestrator for AI-powered moderation and judging
    this.agentOrchestrator = new AgentOrchestrator();
    
    // Winner selection configuration
    this.winnerMethod = 'hybrid'; // Default: hybrid selection (AI-powered)
    this.winnerMethods = {
      'random': 'Random Selection (Fair)',
      'votes': 'Most Votes (Popular)',
      'hybrid': 'Hybrid (AI-Powered)',
      'quality': 'Quality Score (AI)'
    };
  }

  // Create a new battle
  createBattle(topic, duration = 24 * 60 * 60 * 1000) { // 24 hours default
    const battleId = `battle_${Date.now()}`;
    const battle = {
      id: battleId,
      topic: topic,
      startTime: new Date(),
      endTime: new Date(Date.now() + duration),
      status: 'active', // active, voting, ended
      participants: [],
      casts: [],
      votes: [],
      winner: null,
      rewards: {
        winner: 1000,
        runnerUp: 500,
        participation: 50,
        voting: 10
      }
    };
    
    this.battles.set(battleId, battle);
    return battle;
  }

  // Get current active battle
  getCurrentBattle() {
    const now = new Date();
    for (const [id, battle] of this.battles) {
      if (battle.status === 'active' && battle.endTime > now) {
        return battle;
      }
    }
    return null;
  }

  // Submit a cast to a battle
  submitCast(battleId, fid, castText) {
    const battle = this.battles.get(battleId);
    if (!battle) {
      throw new Error('Battle not found');
    }

    if (battle.status !== 'active') {
      throw new Error('Battle is not active');
    }

    if (new Date() > battle.endTime) {
      throw new Error('Battle has ended');
    }

    const cast = {
      id: `cast_${Date.now()}_${fid}`,
      battleId: battleId,
      fid: fid,
      text: castText,
      timestamp: new Date(),
      votes: 0,
      score: 0
    };

    battle.casts.push(cast);
    battle.participants.push(fid);
    this.casts.set(cast.id, cast);

    return cast;
  }

  // Vote for a cast
  voteForCast(battleId, voterFid, castId) {
    const battle = this.battles.get(battleId);
    if (!battle) {
      throw new Error('Battle not found');
    }

    const cast = this.casts.get(castId);
    if (!cast) {
      throw new Error('Cast not found');
    }

    // Check if user already voted
    const existingVote = battle.votes.find(vote => vote.voterFid === voterFid);
    if (existingVote) {
      throw new Error('User already voted');
    }

    const vote = {
      id: `vote_${Date.now()}_${voterFid}`,
      battleId: battleId,
      voterFid: voterFid,
      castId: castId,
      timestamp: new Date()
    };

    battle.votes.push(vote);
    cast.votes += 1;
    this.votes.set(vote.id, vote);

    return vote;
  }

  // End battle and determine winner using Agent Orchestrator
  async endBattle(battleId, method = null) {
    const battle = this.battles.get(battleId);
    if (!battle) {
      throw new Error('Battle not found');
    }

    if (battle.status === 'ended') {
      return battle;
    }

    // Use configured method if no method specified
    const winnerMethod = method || this.winnerMethod;

    try {
      // Get all casts for this battle
      const casts = battle.casts.map(castId => this.casts.get(castId)).filter(Boolean);
      
      if (casts.length === 0) {
        throw new Error('No casts found for battle');
      }

      // Use Agent Orchestrator to complete the battle
      const battleCompletionResult = await this.agentOrchestrator.completeBattle(
        battle,
        casts,
        winnerMethod
      );

      // Extract winner from the result
      battle.winner = battleCompletionResult.judgment.winner;
      battle.winnerMethod = winnerMethod;
      battle.status = 'ended';
      battle.endTimestamp = new Date();
      
      // Store additional AI analysis data
      battle.moderationResults = battleCompletionResult.moderationResults;
      battle.judgmentDetails = battleCompletionResult.judgment.judgmentDetails;
      battle.statistics = battleCompletionResult.statistics;
      battle.aiAnalysis = {
        workflowId: battleCompletionResult.workflowId,
        completedAt: battleCompletionResult.completedAt,
        agents: battleCompletionResult.agents
      };
      
      return battle;

    } catch (error) {
      console.error('Error in AI-powered battle completion:', error);
      
      // Fallback to simple random selection if AI fails
      console.log('Falling back to random selection...');
      battle.winner = this.selectRandomWinner(battle);
      battle.winnerMethod = 'random';
      battle.status = 'ended';
      battle.endTimestamp = new Date();
      battle.aiAnalysis = {
        error: error.message,
        fallbackUsed: true,
        completedAt: new Date().toISOString()
      };
      
      return battle;
    }
  }

  // Legacy winner selection methods removed - now handled by Agent Orchestrator

  // Get battle results
  getBattleResults(battleId) {
    const battle = this.battles.get(battleId);
    if (!battle) {
      throw new Error('Battle not found');
    }

    return {
      id: battle.id,
      topic: battle.topic,
      winner: battle.winner,
      topCasts: battle.casts.slice(0, 3),
      totalParticipants: battle.participants.length,
      totalVotes: battle.votes.length,
      status: battle.status
    };
  }

  // Get user statistics
  getUserStats(fid) {
    const userStats = {
      fid: fid,
      battlesParticipated: 0,
      battlesWon: 0,
      totalCasts: 0,
      totalVotes: 0,
      totalRewards: 0
    };

    // Count participation
    for (const [id, battle] of this.battles) {
      if (battle.participants.includes(fid)) {
        userStats.battlesParticipated++;
        userStats.totalCasts++;
      }
      
      if (battle.winner && battle.winner.fid === fid) {
        userStats.battlesWon++;
      }
    }

    // Count votes
    for (const [id, vote] of this.votes) {
      if (vote.voterFid === fid) {
        userStats.totalVotes++;
      }
    }

    return userStats;
  }

  // Get leaderboard
  getLeaderboard(limit = 10) {
    const userStats = new Map();

    // Calculate stats for all users
    for (const [id, battle] of this.battles) {
      for (const participant of battle.participants) {
        if (!userStats.has(participant)) {
          userStats.set(participant, {
            fid: participant,
            battlesWon: 0,
            totalCasts: 0,
            totalVotes: 0,
            score: 0
          });
        }

        const stats = userStats.get(participant);
        stats.totalCasts++;

        if (battle.winner && battle.winner.fid === participant) {
          stats.battlesWon++;
          stats.score += 100; // Winner bonus
        }
      }
    }

    // Add voting stats
    for (const [id, vote] of this.votes) {
      if (!userStats.has(vote.voterFid)) {
        userStats.set(vote.voterFid, {
          fid: vote.voterFid,
          battlesWon: 0,
          totalCasts: 0,
          totalVotes: 0,
          score: 0
        });
      }

      const stats = userStats.get(vote.voterFid);
      stats.totalVotes++;
      stats.score += 1; // Voting points
    }

    // Sort by score
    const leaderboard = Array.from(userStats.values())
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);

    return leaderboard;
  }

  // Legacy getTrendingTopics method removed - now handled by Agent Orchestrator

  // Set winner selection method
  setWinnerMethod(method) {
    if (this.winnerMethods[method]) {
      this.winnerMethod = method;
      return { success: true, method: method, description: this.winnerMethods[method] };
    }
    return { success: false, error: 'Invalid winner method' };
  }

  // Get current winner method
  getWinnerMethod() {
    return {
      method: this.winnerMethod,
      description: this.winnerMethods[this.winnerMethod],
      availableMethods: this.winnerMethods
    };
  }

  // Get winner selection statistics
  getWinnerStats() {
    const stats = {
      totalBattles: this.battles.size,
      endedBattles: 0,
      winnersByMethod: {},
      averageParticipants: 0,
      averageVotes: 0
    };

    let totalParticipants = 0;
    let totalVotes = 0;

    for (const [id, battle] of this.battles) {
      if (battle.status === 'ended') {
        stats.endedBattles++;
        totalParticipants += battle.participants.length;
        totalVotes += battle.votes.length;
        
        // Count winners by method (if we track this)
        const method = battle.winnerMethod || 'random';
        stats.winnersByMethod[method] = (stats.winnersByMethod[method] || 0) + 1;
      }
    }

    if (stats.endedBattles > 0) {
      stats.averageParticipants = Math.round(totalParticipants / stats.endedBattles);
      stats.averageVotes = Math.round(totalVotes / stats.endedBattles);
    }

    return stats;
  }

  // Clean up old battles
  cleanupOldBattles() {
    const cutoffDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000); // 7 days ago
    
    for (const [id, battle] of this.battles) {
      if (battle.endTime < cutoffDate) {
        this.battles.delete(id);
      }
    }
  }
}

// Create singleton instance
const battleService = new BattleService();

export default battleService;
