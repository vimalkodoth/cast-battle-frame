// scripts/test-agentic-system.js
import dotenv from 'dotenv';
import AgentOrchestrator from '../lib/agents/agent-orchestrator.js';

// Load environment variables
dotenv.config();

async function testAgenticSystem() {
  console.log('🤖 Testing Agentic AI System...\n');

  const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;

  if (!apiKey || apiKey === 'your_google_api_key_here') {
    console.log('❌ Please set your GOOGLE_GENERATIVE_AI_API_KEY in the .env file');
    console.log('   1. Go to: https://makersuite.google.com/app/apikey');
    console.log('   2. Create a new API key');
    console.log('   3. Add it to your .env file\n');
    return;
  }

  try {
    // Initialize Agent Orchestrator
    console.log('1️⃣ Initializing Agent Orchestrator...');
    const orchestrator = new AgentOrchestrator(apiKey);
    
    // Test all agents
    console.log('2️⃣ Testing all agents...');
    const agentTestResults = await orchestrator.testAllAgents();
    
    console.log('\n📊 Agent Test Results:');
    Object.entries(agentTestResults.results).forEach(([agentName, result]) => {
      const status = result.status === 'success' ? '✅' : '❌';
      console.log(`   ${status} ${agentName}: ${result.status}`);
      if (result.error) {
        console.log(`      Error: ${result.error}`);
      }
    });

    if (!agentTestResults.allSuccessful) {
      console.log('\n❌ Some agents failed. Please check your API key and try again.');
      return;
    }

    // Test daily battle topic generation
    console.log('\n3️⃣ Testing daily battle topic generation...');
    const battleTopicResult = await orchestrator.generateDailyBattleTopic();
    
    console.log('\n🎯 Generated Battle Topic:');
    console.log(`   Title: ${battleTopicResult.debateTopic.title}`);
    console.log(`   Description: ${battleTopicResult.debateTopic.description}`);
    console.log(`   Category: ${battleTopicResult.debateTopic.category}`);
    console.log(`   Source: ${battleTopicResult.debateTopic.source}`);
    
    console.log('\n💬 Debate Points:');
    Object.entries(battleTopicResult.debateTopic.debatePoints).forEach(([side, points]) => {
      console.log(`   ${side}:`);
      points.forEach(point => console.log(`     • ${point}`));
    });

    // Test quality analysis
    console.log('\n4️⃣ Testing quality analysis...');
    const qualityAnalysis = battleTopicResult.qualityAnalysis;
    console.log(`   Overall Score: ${qualityAnalysis.overallScore}/10`);
    console.log(`   Balance Score: ${qualityAnalysis.balanceScore}/10`);
    console.log(`   Clarity Score: ${qualityAnalysis.clarityScore}/10`);
    console.log(`   Engagement Score: ${qualityAnalysis.engagementScore}/10`);

    // Test cast moderation
    console.log('\n5️⃣ Testing cast moderation...');
    const testCast = "I believe this policy is fundamentally flawed because it doesn't address the root causes of the problem. We need a more comprehensive approach that considers all stakeholders.";
    const moderationResult = await orchestrator.moderateCast(testCast, battleTopicResult.debateTopic);
    
    console.log(`   Appropriate: ${moderationResult.isAppropriate ? '✅' : '❌'}`);
    console.log(`   Quality Score: ${moderationResult.qualityScore}/10`);
    console.log(`   Relevance Score: ${moderationResult.relevanceScore}/10`);
    console.log(`   Engagement Score: ${moderationResult.engagementScore}/10`);
    console.log(`   Recommendation: ${moderationResult.recommendation}`);

    // Test battle completion workflow
    console.log('\n6️⃣ Testing battle completion workflow...');
    const mockCasts = [
      {
        id: 'cast1',
        userId: 'user1',
        content: testCast,
        submittedAt: new Date().toISOString()
      },
      {
        id: 'cast2',
        userId: 'user2',
        content: "I disagree with the previous comment. This policy is actually well-thought-out and addresses the core issues effectively.",
        submittedAt: new Date().toISOString()
      }
    ];

    // Create a proper mock battle object with required fields
    const mockBattle = {
      id: 'test_battle_123',
      topic: battleTopicResult.debateTopic,
      startTime: new Date(),
      endTime: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours from now
      status: 'active',
      participants: ['user1', 'user2'],
      casts: ['cast1', 'cast2'],
      votes: [],
      winner: null,
      winnerMethod: null
    };

    const battleCompletionResult = await orchestrator.completeBattle(
      mockBattle,
      mockCasts,
      'hybrid'
    );

    console.log(`   Winner: Cast ${battleCompletionResult.judgment.winner.id}`);
    console.log(`   Winner Method: ${battleCompletionResult.judgment.winnerMethod}`);
    console.log(`   Total Casts: ${battleCompletionResult.judgment.castCount}`);
    console.log(`   Appropriate Casts: ${battleCompletionResult.judgment.appropriateCastCount}`);

    // Get workflow statistics
    console.log('\n7️⃣ Workflow Statistics:');
    const stats = orchestrator.getWorkflowStatistics();
    console.log(`   Total Workflows: ${stats.totalWorkflows}`);
    console.log(`   Success Rate: ${stats.successRate}%`);
    console.log(`   Completed: ${stats.completedWorkflows}`);
    console.log(`   Failed: ${stats.failedWorkflows}`);

    // Get agent status
    console.log('\n8️⃣ Agent Status:');
    const agentStatus = await orchestrator.getAgentStatus();
    Object.entries(agentStatus).forEach(([agentName, status]) => {
      console.log(`   ${status.name}: ${status.status} (${status.role})`);
    });

    console.log('\n🎉 Agentic AI System test completed successfully!');
    console.log('\n✅ All agents are working correctly');
    console.log('✅ Daily battle topic generation works');
    console.log('✅ Cast moderation works');
    console.log('✅ Battle completion workflow works');
    console.log('✅ Quality analysis works');

  } catch (error) {
    console.log('❌ Error testing agentic system:');
    console.log(`Error: ${error.message}`);
    
    if (error.message.includes('API key')) {
      console.log('\n💡 Make sure your GEMINI_API_KEY is correct in the .env file');
    }
  }
}

// Run the test
testAgenticSystem().catch(console.error);
