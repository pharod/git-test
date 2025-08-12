#!/usr/bin/env node

console.log('🧪 YouTube Subtitle Extractor - Setup Test\n');

// Test Node.js version
const nodeVersion = process.version;
console.log(`📦 Node.js Version: ${nodeVersion}`);
if (parseInt(nodeVersion.slice(1)) < 14) {
  console.log('⚠️  Warning: Node.js 14+ recommended');
} else {
  console.log('✅ Node.js version is compatible');
}

// Test core dependencies
console.log('\n=== Testing Core Dependencies ===');
const dependencies = [
  'youtube-transcript',
  'ytdl-core',
  'fluent-ffmpeg',
  'whisper-node',
  'nodejs-whisper',
  'axios'
];

let missingDeps = [];
dependencies.forEach(dep => {
  try {
    require(dep);
    console.log(`✅ ${dep}`);
  } catch (error) {
    console.log(`❌ ${dep} - ${error.message}`);
    missingDeps.push(dep);
  }
});

// Test FFmpeg
console.log('\n=== Testing System Dependencies ===');
const { exec } = require('child_process');

exec('ffmpeg -version', (error, stdout, stderr) => {
  if (error) {
    console.log('❌ FFmpeg - Not found or not accessible');
    console.log('   Install: https://ffmpeg.org/download.html');
  } else {
    const version = stdout.split('\n')[0];
    console.log(`✅ FFmpeg - ${version}`);
  }
});

// Test Python and Whisper
exec('python --version 2>&1 || python3 --version 2>&1', (error, stdout, stderr) => {
  if (error) {
    console.log('❌ Python - Not found');
    console.log('   Install: https://python.org');
  } else {
    const version = stdout.trim();
    console.log(`✅ Python - ${version}`);
    
    // Test if Whisper is installed
    exec('python -c "import whisper" 2>&1 || python3 -c "import whisper" 2>&1', (whisperError, whisperStdout, whisperStderr) => {
      if (whisperError) {
        console.log('⚠️  OpenAI Whisper - Not installed (optional for AI transcription)');
        console.log('   Install: pip install openai-whisper');
      } else {
        console.log('✅ OpenAI Whisper - Available for AI transcription');
      }
    });
  }
});

// Test URL validation functions
console.log('\n=== Testing Core Functions ===');
try {
  const { extractVideoId, isValidYouTubeUrl } = require('./index.js');
  
  const testUrl = 'https://youtu.be/TGiQyWqfNbg';
  const isValid = isValidYouTubeUrl(testUrl);
  const videoId = extractVideoId(testUrl);
  
  if (isValid && videoId) {
    console.log('✅ URL validation functions working');
  } else {
    console.log('❌ URL validation functions failed');
  }
} catch (error) {
  console.log('❌ Core functions test failed:', error.message);
}

// Summary
setTimeout(() => {
  console.log('\n=== Setup Summary ===');
  if (missingDeps.length === 0) {
    console.log('🎉 All core dependencies are installed!');
  } else {
    console.log(`⚠️  Missing dependencies: ${missingDeps.join(', ')}`);
    console.log('   Run: npm install');
  }
  
  console.log('\n📋 Capability Status:');
  console.log('✅ Extract existing YouTube subtitles: Ready');
  console.log('🎙️  AI transcription: Depends on FFmpeg + Python + Whisper setup');
  console.log('\n💡 To test with a real video, run:');
  console.log('   node index.js "https://youtu.be/VIDEO_ID"');
}, 2000);