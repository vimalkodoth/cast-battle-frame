const fs = require('fs');
const path = require('path');

function setupEnvironment() {
  console.log('🔧 Setting up environment for Cast Battle Frame...\n');
  
  const envPath = path.join(__dirname, '..', '.env');
  const envExamplePath = path.join(__dirname, '..', 'env.example');
  
  // Check if .env already exists
  if (fs.existsSync(envPath)) {
    console.log('✅ .env file already exists');
    console.log('📝 Please edit .env file with your API keys:\n');
    console.log('   NEWS_API_KEY=your_news_api_key_here');
    console.log('   PRIVATE_KEY=your_private_key_here');
    console.log('   BASESCAN_API_KEY=your_basescan_api_key_here\n');
    return;
  }
  
  // Check if env.example exists
  if (!fs.existsSync(envExamplePath)) {
    console.error('❌ env.example file not found');
    return;
  }
  
  try {
    // Copy env.example to .env
    const envExample = fs.readFileSync(envExamplePath, 'utf8');
    fs.writeFileSync(envPath, envExample);
    
    console.log('✅ Created .env file from env.example');
    console.log('📝 Please edit .env file with your API keys:\n');
    
    // Show what needs to be filled
    const requiredKeys = [
      'NEWS_API_KEY',
      'PRIVATE_KEY', 
      'BASESCAN_API_KEY'
    ];
    
    requiredKeys.forEach(key => {
      console.log(`   ${key}=your_${key.toLowerCase()}_here`);
    });
    
    console.log('\n🔗 Get your API keys:');
    console.log('   NewsAPI: https://newsapi.org/');
    console.log('   BaseScan: https://basescan.org/');
    console.log('   Private Key: Your wallet private key\n');
    
    console.log('🧪 After adding keys, test with:');
    console.log('   node scripts/test-news-api.js\n');
    
  } catch (error) {
    console.error('❌ Error creating .env file:', error.message);
  }
}

// Run setup
setupEnvironment();
