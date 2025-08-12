#!/usr/bin/env node

const { YoutubeTranscript } = require('youtube-transcript');
const fs = require('fs');
const path = require('path');
const { 
  downloadVideo, 
  extractAudioToWav, 
  transcribeAudio, 
  cleanupFiles, 
  getVideoInfo 
} = require('./videoProcessor');

/**
 * Extract video ID from YouTube URL
 * @param {string} url - YouTube URL
 * @returns {string|null} - Video ID or null if invalid
 */
function extractVideoId(url) {
  const regex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
  const match = url.match(regex);
  return match ? match[1] : null;
}

/**
 * Validate YouTube URL
 * @param {string} url - URL to validate
 * @returns {boolean} - True if valid YouTube URL
 */
function isValidYouTubeUrl(url) {
  const regex = /^(https?:\/\/)?(www\.)?(youtube\.com\/(watch\?v=|embed\/|v\/)|youtu\.be\/)[\w-]+/;
  return regex.test(url);
}

/**
 * Format transcript text for better readability
 * @param {Array} transcript - Raw transcript array
 * @returns {string} - Formatted transcript text
 */
function formatTranscript(transcript) {
  return transcript
    .map(entry => {
      const minutes = Math.floor(entry.offset / 60000);
      const seconds = Math.floor((entry.offset % 60000) / 1000);
      const timestamp = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
      return `[${timestamp}] ${entry.text}`;
    })
    .join('\n');
}

/**
 * Save transcript to file
 * @param {string} transcript - Formatted transcript text
 * @param {string} videoId - YouTube video ID
 * @param {string} format - Output format (txt, json, srt)
 */
function saveTranscript(transcript, videoId, format = 'txt') {
  const filename = `transcript_${videoId}.${format}`;
  const filepath = path.join(__dirname, filename);
  
  fs.writeFileSync(filepath, transcript, 'utf8');
  console.log(`✅ Transcript saved to: ${filename}`);
}

/**
 * Convert transcript to SRT format
 * @param {Array} transcript - Raw transcript array
 * @returns {string} - SRT formatted transcript
 */
function convertToSRT(transcript) {
  return transcript
    .map((entry, index) => {
      const startTime = formatSRTTime(entry.offset);
      const endTime = formatSRTTime(entry.offset + entry.duration);
      return `${index + 1}\n${startTime} --> ${endTime}\n${entry.text}\n`;
    })
    .join('\n');
}

/**
 * Format time for SRT format
 * @param {number} ms - Time in milliseconds
 * @returns {string} - SRT formatted time
 */
function formatSRTTime(ms) {
  const hours = Math.floor(ms / 3600000);
  const minutes = Math.floor((ms % 3600000) / 60000);
  const seconds = Math.floor((ms % 60000) / 1000);
  const milliseconds = ms % 1000;
  
  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')},${milliseconds.toString().padStart(3, '0')}`;
}

/**
 * Main function to extract subtitles with transcription fallback
 * @param {string} url - YouTube video URL
 * @param {string} format - Output format (txt, json, srt)
 * @param {object} options - Additional options
 */
async function extractSubtitles(url, format = 'txt', options = {}) {
  const {
    forceTranscribe = false,
    language = 'en',
    model = 'base',
    keepFiles = false
  } = options;

  let tempFiles = [];
  
  try {
    console.log('🔍 Validating YouTube URL...');
    
    if (!isValidYouTubeUrl(url)) {
      throw new Error('Invalid YouTube URL provided');
    }
    
    const videoId = extractVideoId(url);
    if (!videoId) {
      throw new Error('Could not extract video ID from URL');
    }
    
    console.log(`📹 Video ID: ${videoId}`);
    
    // Get video info
    try {
      const videoInfo = await getVideoInfo(videoId);
      console.log(`🎬 Video: ${videoInfo.title}`);
      console.log(`👤 Author: ${videoInfo.author}`);
      console.log(`⏱️  Duration: ${Math.floor(videoInfo.duration / 60)}:${(videoInfo.duration % 60).toString().padStart(2, '0')}`);
    } catch (infoError) {
      console.warn('⚠️  Could not get video info:', infoError.message);
    }

    let transcript = null;

    // Try to get existing transcript first (unless forced to transcribe)
    if (!forceTranscribe) {
      try {
        console.log('📥 Fetching existing transcript...');
        transcript = await YoutubeTranscript.fetchTranscript(videoId);
        
        if (transcript && transcript.length > 0) {
          console.log(`✅ Found ${transcript.length} existing transcript entries`);
        }
      } catch (transcriptError) {
        console.log('📭 No existing transcript found');
        console.log('🎙️  Will attempt to transcribe audio...');
      }
    } else {
      console.log('🎙️  Forced transcription mode - skipping existing transcript check');
    }

    // If no existing transcript, download and transcribe
    if (!transcript || transcript.length === 0) {
      try {
        console.log('\n🔄 Starting automatic transcription process...');
        
        // Download audio
        const audioPath = await downloadVideo(videoId);
        tempFiles.push(audioPath);
        
        // Convert to WAV
        const wavPath = await extractAudioToWav(audioPath);
        tempFiles.push(wavPath);
        
        // Transcribe
        transcript = await transcribeAudio(wavPath, {
          language,
          model,
          includeTimestamps: true
        });
        
        if (!transcript || transcript.length === 0) {
          throw new Error('Transcription failed to produce any results');
        }
        
        console.log(`✅ Generated ${transcript.length} transcript entries from audio`);
        
      } catch (transcriptionError) {
        console.error('\n❌ Transcription failed:', transcriptionError.message);
        
        if (transcriptionError.message.includes('No working speech-to-text engine')) {
          console.error('\n💡 To enable automatic transcription:');
          console.error('   1. Install Python: https://python.org');
          console.error('   2. Install Whisper: pip install openai-whisper');
          console.error('   3. Or try: pip install whisper-cpp');
          console.error('\n   For now, this tool can only extract existing subtitles.');
        }
        
        process.exit(1);
      }
    }
    
    // Generate output
    let output;
    let filename;
    
    switch (format.toLowerCase()) {
      case 'json':
        output = JSON.stringify(transcript, null, 2);
        filename = `transcript_${videoId}.json`;
        break;
      case 'srt':
        output = convertToSRT(transcript);
        filename = `transcript_${videoId}.srt`;
        break;
      case 'txt':
      default:
        output = formatTranscript(transcript);
        filename = `transcript_${videoId}.txt`;
        break;
    }
    
    const filepath = path.join(__dirname, filename);
    fs.writeFileSync(filepath, output, 'utf8');
    
    console.log(`\n✅ Transcript saved to: ${filename}`);
    console.log(`📄 File location: ${filepath}`);
    
    // Show preview
    console.log('\n📖 Preview (first 3 entries):');
    const preview = transcript.slice(0, 3);
    preview.forEach((entry, index) => {
      const minutes = Math.floor(entry.offset / 60000);
      const seconds = Math.floor((entry.offset % 60000) / 1000);
      const timestamp = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
      console.log(`[${timestamp}] ${entry.text}`);
    });
    
    if (transcript.length > 3) {
      console.log('...');
    }
    
    // Cleanup temporary files unless keeping them
    if (!keepFiles && tempFiles.length > 0) {
      cleanupFiles(tempFiles);
    } else if (keepFiles && tempFiles.length > 0) {
      console.log('\n📁 Temporary files kept:');
      tempFiles.forEach(file => console.log(`   ${file}`));
    }
    
  } catch (error) {
    console.error('\n❌ Error:', error.message);
    
    // Cleanup on error
    if (tempFiles.length > 0) {
      cleanupFiles(tempFiles);
    }
    
    if (error.message.includes('Transcript is disabled')) {
      console.error('\n💡 This video has disabled transcripts/captions');
      console.error('   The tool will try automatic transcription instead...');
    } else if (error.message.includes('No transcript available')) {
      console.error('\n💡 No captions found - trying automatic transcription...');
    } else if (error.message.includes('Video unavailable')) {
      console.error('\n💡 Make sure the video exists and is public');
    } else if (error.message.includes('Invalid YouTube URL')) {
      console.error('\n💡 Please provide a valid YouTube URL');
    }
    
    process.exit(1);
  }
}

// Parse command line arguments
function main() {
  const args = process.argv.slice(2);
  
  if (args.length === 0) {
    console.log('🎬 YouTube Subtitle Extractor (Enhanced)');
    console.log('Usage: node index.js <youtube_url> [format] [options]');
    console.log('');
    console.log('Arguments:');
    console.log('  youtube_url  YouTube video URL');
    console.log('  format       Output format: txt (default), json, srt');
    console.log('');
    console.log('Options (append after format):');
    console.log('  --force-transcribe    Force audio transcription even if subtitles exist');
    console.log('  --language=LANG       Language for transcription (default: en)');
    console.log('  --model=MODEL         Whisper model size: tiny, base, small, medium, large (default: base)');
    console.log('  --keep-files          Keep temporary audio files after processing');
    console.log('');
    console.log('Examples:');
    console.log('  node index.js "https://youtu.be/TGiQyWqfNbg"');
    console.log('  node index.js "https://youtu.be/TGiQyWqfNbg" srt');
    console.log('  node index.js "https://youtu.be/TGiQyWqfNbg" txt --force-transcribe');
    console.log('  node index.js "https://youtu.be/TGiQyWqfNbg" json --language=es --model=small');
    console.log('  npm start "https://youtu.be/TGiQyWqfNbg" srt --keep-files');
    console.log('');
    console.log('Features:');
    console.log('  ✅ Extract existing YouTube subtitles/captions');
    console.log('  🎙️  Automatic speech-to-text transcription (when no subtitles)');
    console.log('  📄 Multiple output formats (TXT, JSON, SRT)');
    console.log('  🌍 Multi-language support');
    console.log('  ⏰ Timestamp preservation');
    process.exit(0);
  }
  
  const url = args[0];
  const format = args[1] || 'txt';
  
  // Parse options
  const options = {
    forceTranscribe: args.includes('--force-transcribe'),
    keepFiles: args.includes('--keep-files'),
    language: 'en',
    model: 'base'
  };
  
  // Parse language option
  const langArg = args.find(arg => arg.startsWith('--language='));
  if (langArg) {
    options.language = langArg.split('=')[1];
  }
  
  // Parse model option
  const modelArg = args.find(arg => arg.startsWith('--model='));
  if (modelArg) {
    options.model = modelArg.split('=')[1];
  }
  
  console.log('🎬 YouTube Subtitle Extractor (Enhanced)');
  console.log('=========================================');
  
  if (options.forceTranscribe) {
    console.log('🎙️  Mode: Forced Transcription');
  } else {
    console.log('📋 Mode: Smart (subtitles first, then transcription)');
  }
  
  if (options.language !== 'en') {
    console.log(`🌍 Language: ${options.language}`);
  }
  
  if (options.model !== 'base') {
    console.log(`🧠 Model: ${options.model}`);
  }
  
  extractSubtitles(url, format, options);
}

// Default URL for testing if no arguments provided and NODE_ENV is development
if (require.main === module) {
  if (process.argv.length === 2 && process.env.NODE_ENV === 'development') {
    // Use the provided URL for testing
    const testUrl = 'https://youtu.be/TGiQyWqfNbg?si=PinwPl5hadRxv-d4';
    console.log('🧪 Development mode - using test URL');
    extractSubtitles(testUrl, 'txt');
  } else {
    main();
  }
}

module.exports = { extractSubtitles, extractVideoId, isValidYouTubeUrl };