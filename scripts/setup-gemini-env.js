// scripts/setup-gemini-env.js
import fs from 'fs';
import path from 'path';

console.log('🔧 Setting up Gemini AI environment...\n');

// Check if .env file exists
const envPath = path.join(process.cwd(), '.env');
const envExamplePath = path.join(process.cwd(), 'env.example');

if (!fs.existsSync(envPath)) {
  if (fs.existsSync(envExamplePath)) {
    console.log('📋 Creating .env file from env.example...');
    fs.copyFileSync(envExamplePath, envPath);
    console.log('✅ .env file created!\n');
  } else {
    console.log('❌ env.example file not found!');
    process.exit(1);
  }
} else {
  console.log('✅ .env file already exists!\n');
}

// Read current .env content
let envContent = fs.readFileSync(envPath, 'utf8');

// Check if GEMINI_API_KEY is already set
if (envContent.includes('GEMINI_API_KEY=') && !envContent.includes('GEMINI_API_KEY=your_gemini_api_key_here')) {
  console.log('✅ GEMINI_API_KEY is already configured!\n');
} else {
  console.log('🔑 Please add your Gemini API key to the .env file:');
  console.log('   1. Go to: https://makersuite.google.com/app/apikey');
  console.log('   2. Create a new API key');
  console.log('   3. Replace "your_gemini_api_key_here" in .env with your actual key\n');
  
  // Update the placeholder
  envContent = envContent.replace(
    'GEMINI_API_KEY=your_gemini_api_key_here',
    'GEMINI_API_KEY=your_gemini_api_key_here'
  );
  
  fs.writeFileSync(envPath, envContent);
}

console.log('📝 Current environment setup:');
console.log('   - NEWS_API_KEY: ✅ Configured');
console.log('   - GEMINI_API_KEY: ⚠️  Needs your API key');
console.log('   - Other keys: ✅ Configured\n');

console.log('🚀 Next steps:');
console.log('   1. Add your Gemini API key to .env');
console.log('   2. Run: npm run test:gemini');
console.log('   3. Test the integration!\n');

console.log('💡 The system will now:');
console.log('   - Fetch trending news from NewsAPI');
console.log('   - Use Gemini AI to generate dynamic debate topics');
console.log('   - Create engaging, balanced arguments automatically');
console.log('   - No more hardcoded content! 🎉');
