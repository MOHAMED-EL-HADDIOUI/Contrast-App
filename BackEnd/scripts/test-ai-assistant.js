#!/usr/bin/env node

const { execSync } = require('child_process');
const path = require('path');

console.log('🧪 Running AI Assistant Test Suite...\n');

const testSuites = [
  {
    name: 'Ollama Service Tests',
    command: 'npm run test:ai-assistant -- --testNamePattern="OllamaService"',
    description: 'Testing Ollama integration and AI model communication',
  },
  {
    name: 'RAG Service Tests',
    command: 'npm run test:ai-assistant -- --testNamePattern="RAGService"',
    description: 'Testing retrieval-augmented generation and vector database',
  },
  {
    name: 'AI Assistant Service Tests',
    command: 'npm run test:ai-assistant -- --testNamePattern="AIAssistantService"',
    description: 'Testing main AI assistant orchestration logic',
  },
  {
    name: 'AI Assistant Controller Tests',
    command: 'npm run test:ai-assistant -- --testNamePattern="AIAssistantController"',
    description: 'Testing API endpoints and request handling',
  },
  {
    name: 'Contextual Assistance Tests',
    command: 'npm run test:ai-assistant -- --testNamePattern="ContextualAssistanceService"',
    description: 'Testing contextual help and proactive messaging',
  },
  {
    name: 'Integration Tests',
    command: 'npm run test:ai-assistant -- --testPathPattern="integration"',
    description: 'Testing end-to-end AI assistant functionality',
  },
];

let passedTests = 0;
let failedTests = 0;

for (const suite of testSuites) {
  console.log(`\n📋 ${suite.name}`);
  console.log(`   ${suite.description}`);
  console.log('   ' + '─'.repeat(50));
  
  try {
    execSync(suite.command, { 
      stdio: 'inherit',
      cwd: path.join(__dirname, '..'),
    });
    console.log(`✅ ${suite.name} - PASSED`);
    passedTests++;
  } catch (error) {
    console.log(`❌ ${suite.name} - FAILED`);
    failedTests++;
  }
}

console.log('\n' + '='.repeat(60));
console.log('📊 Test Summary');
console.log('='.repeat(60));
console.log(`✅ Passed: ${passedTests}`);
console.log(`❌ Failed: ${failedTests}`);
console.log(`📈 Total: ${passedTests + failedTests}`);

if (failedTests === 0) {
  console.log('\n🎉 All AI Assistant tests passed!');
  process.exit(0);
} else {
  console.log('\n💥 Some tests failed. Please check the output above.');
  process.exit(1);
}
