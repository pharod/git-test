#!/usr/bin/env node

const { extractVideoId, isValidYouTubeUrl } = require('./index.js');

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

console.log('=== Usage Instructions ===');
console.log('To use this tool with a video that has captions enabled:');
console.log('1. Find a YouTube video with captions/subtitles');
console.log('2. Run: node index.js "VIDEO_URL"');
console.log('3. Choose format: node index.js "VIDEO_URL" [txt|json|srt]');
console.log('\nNote: The provided test video has disabled captions.');
console.log('Try with educational videos, TED talks, or official channels');
console.log('that typically have captions enabled.');