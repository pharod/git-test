#!/usr/bin/env node

const { extractVideoId, isValidYouTubeUrl } = require('./index.js');
const { 
  formatWhisperNodeOutput, 
  formatNodejsWhisperOutput 
} = require('./videoProcessor.js');

console.log('🧪 YouTube Subtitle Extractor - Demo & Test\n');

// Test URL validation
console.log('=== URL Validation Tests ===');
const testUrls = [
  'https://youtu.be/TGiQyWqfNbg?si=PinwPl5hadRxv-d4',
  'https://www.youtube.com/watch?v=TGiQyWqfNbg',
  'https://youtube.com/watch?v=TGiQyWqfNbg',
  'https://youtu.be/TGiQyWqfNbg',
  'invalid-url',
  'https://example.com',
  'https://www.youtube.com/watch?v=invalid_id_too_long'
];

testUrls.forEach(url => {
  const isValid = isValidYouTubeUrl(url);
  const videoId = extractVideoId(url);
  console.log(`URL: ${url}`);
  console.log(`  ✅ Valid: ${isValid}`);
  console.log(`  🆔 Video ID: ${videoId || 'None'}\n`);
});

// Show what the transcript output would look like
console.log('=== Sample Transcript Output (TXT format) ===');
const sampleTranscript = [
  { text: "Welcome to this tutorial", offset: 0, duration: 3000 },
  { text: "Today we'll learn about extracting subtitles", offset: 3000, duration: 4000 },
  { text: "from YouTube videos using Node.js", offset: 7000, duration: 3500 },
  { text: "This is very useful for content analysis", offset: 10500, duration: 4000 },
  { text: "and accessibility purposes", offset: 14500, duration: 3000 }
];

sampleTranscript.forEach(entry => {
  const minutes = Math.floor(entry.offset / 60000);
  const seconds = Math.floor((entry.offset % 60000) / 1000);
  const timestamp = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  console.log(`[${timestamp}] ${entry.text}`);
});

console.log('\n=== Sample Transcript Output (JSON format) ===');
console.log(JSON.stringify(sampleTranscript.slice(0, 2), null, 2));

console.log('\n=== Sample Transcript Output (SRT format) ===');
function formatSRTTime(ms) {
  const hours = Math.floor(ms / 3600000);
  const minutes = Math.floor((ms % 3600000) / 60000);
  const seconds = Math.floor((ms % 60000) / 1000);
  const milliseconds = ms % 1000;
  
  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')},${milliseconds.toString().padStart(3, '0')}`;
}

sampleTranscript.slice(0, 2).forEach((entry, index) => {
  const startTime = formatSRTTime(entry.offset);
  const endTime = formatSRTTime(entry.offset + entry.duration);
  console.log(`${index + 1}\n${startTime} --> ${endTime}\n${entry.text}\n`);
});

console.log('=== Enhanced Features Demo ===');
console.log('🚀 NEW: Automatic transcription when subtitles are not available!');
console.log('');
console.log('Enhanced usage options:');
console.log('1. Basic: node index.js "VIDEO_URL"');
console.log('2. Force transcription: node index.js "VIDEO_URL" txt --force-transcribe');
console.log('3. Different language: node index.js "VIDEO_URL" srt --language=es');
console.log('4. Different AI model: node index.js "VIDEO_URL" json --model=small');
console.log('5. Keep audio files: node index.js "VIDEO_URL" txt --keep-files');
console.log('');
console.log('=== How It Works ===');
console.log('1. 📋 Smart Mode: Tries existing subtitles first');
console.log('2. 📥 If no subtitles: Downloads video audio');
console.log('3. 🎵 Converts audio to optimal format');
console.log('4. 🎙️  Uses AI (Whisper) to transcribe speech');
console.log('5. ⏰ Preserves timestamps in all formats');
console.log('6. 🧹 Cleans up temporary files');
console.log('');
console.log('=== AI Transcription Sample ===');

// Show what AI transcription output would look like
const mockWhisperOutput = [
  { speech: "Welcome to this tutorial on machine learning", start: 0, end: 3 },
  { speech: "Today we'll explore neural networks", start: 3.5, end: 6 },
  { speech: "and their practical applications", start: 6.2, end: 8.5 }
];

const formattedOutput = formatWhisperNodeOutput(mockWhisperOutput);
console.log('AI-generated transcript with timestamps:');
formattedOutput.forEach(entry => {
  const minutes = Math.floor(entry.offset / 60000);
  const seconds = Math.floor((entry.offset % 60000) / 1000);
  const timestamp = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  console.log(`[${timestamp}] ${entry.text}`);
});

console.log('');
console.log('=== Supported Languages ===');
console.log('English, Spanish, French, German, Italian, Portuguese,');
console.log('Russian, Japanese, Korean, Chinese, Arabic, Turkish,');
console.log('Hindi, and many more! Use --language=LANG');
console.log('');
console.log('=== Requirements for AI Transcription ===');
console.log('• FFmpeg installed (for audio processing)');
console.log('• Python + OpenAI Whisper (pip install openai-whisper)');
console.log('• Sufficient disk space for temporary files');
console.log('• Processing power (larger models need more resources)');
console.log('');
console.log('=== Note ===');
console.log('Even if subtitles exist, you can force transcription');
console.log('to get potentially more accurate or different results!');