const ytdl = require('ytdl-core');
const ffmpeg = require('fluent-ffmpeg');
const fs = require('fs');
const path = require('path');

// Try to import whisper packages with fallback
let whisperNode, nodejsWhisper;
try {
  whisperNode = require('whisper-node');
} catch (e) {
  console.warn('whisper-node not available');
}

try {
  nodejsWhisper = require('nodejs-whisper');
} catch (e) {
  console.warn('nodejs-whisper not available');
}

/**
 * Download video/audio from YouTube
 * @param {string} videoId - YouTube video ID
 * @param {string} outputDir - Directory to save files
 * @returns {Promise<string>} - Path to downloaded audio file
 */
async function downloadVideo(videoId, outputDir = './temp') {
  return new Promise(async (resolve, reject) => {
    try {
      // Ensure temp directory exists
      if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
      }

      const outputPath = path.join(outputDir, `${videoId}_audio.webm`);
      
      console.log('📥 Downloading audio from YouTube...');
      
      // Get video info first
      const info = await ytdl.getInfo(videoId);
      console.log(`🎬 Video: ${info.videoDetails.title}`);
      console.log(`⏱️  Duration: ${Math.floor(info.videoDetails.lengthSeconds / 60)}:${(info.videoDetails.lengthSeconds % 60).toString().padStart(2, '0')}`);

      // Download audio only
      const audioStream = ytdl(videoId, {
        quality: 'highestaudio',
        filter: 'audioonly',
      });

      const writeStream = fs.createWriteStream(outputPath);
      audioStream.pipe(writeStream);

      writeStream.on('finish', () => {
        console.log('✅ Audio download completed');
        resolve(outputPath);
      });

      writeStream.on('error', (error) => {
        console.error('❌ Download error:', error);
        reject(error);
      });

      // Track download progress
      let downloadedBytes = 0;
      audioStream.on('data', (chunk) => {
        downloadedBytes += chunk.length;
      });

      audioStream.on('progress', (chunkLength, downloaded, total) => {
        const percent = (downloaded / total * 100).toFixed(1);
        process.stdout.write(`\r📊 Downloaded: ${percent}%`);
      });

    } catch (error) {
      console.error('❌ Error downloading video:', error);
      reject(error);
    }
  });
}

/**
 * Extract and convert audio to WAV format for transcription
 * @param {string} inputPath - Path to input audio file
 * @param {string} outputDir - Directory to save converted file
 * @returns {Promise<string>} - Path to converted WAV file
 */
async function extractAudioToWav(inputPath, outputDir = './temp') {
  return new Promise((resolve, reject) => {
    const filename = path.basename(inputPath, path.extname(inputPath));
    const outputPath = path.join(outputDir, `${filename}.wav`);

    console.log('\n🎵 Converting audio to WAV format...');

    ffmpeg(inputPath)
      .toFormat('wav')
      .audioChannels(1) // Mono
      .audioFrequency(16000) // 16kHz sample rate (good for speech recognition)
      .on('start', (commandLine) => {
        console.log('🔄 FFmpeg process started');
      })
      .on('progress', (progress) => {
        if (progress.percent) {
          process.stdout.write(`\r🎵 Converting: ${progress.percent.toFixed(1)}%`);
        }
      })
      .on('end', () => {
        console.log('\n✅ Audio conversion completed');
        resolve(outputPath);
      })
      .on('error', (error) => {
        console.error('\n❌ Audio conversion error:', error);
        reject(error);
      })
      .save(outputPath);
  });
}

/**
 * Transcribe audio using Whisper (with multiple fallbacks)
 * @param {string} audioPath - Path to audio file
 * @param {object} options - Transcription options
 * @returns {Promise<Array>} - Transcript with timestamps
 */
async function transcribeAudio(audioPath, options = {}) {
  const {
    language = 'en',
    model = 'base',
    includeTimestamps = true
  } = options;

  console.log('\n🎙️  Starting speech-to-text transcription...');
  console.log(`📁 Audio file: ${audioPath}`);
  console.log(`🌍 Language: ${language}`);
  console.log(`🧠 Model: ${model}`);

  // Try whisper-node first
  if (whisperNode) {
    try {
      console.log('🔄 Using whisper-node for transcription...');
      
      const transcript = await whisperNode(audioPath, {
        modelName: model,
        whisperOptions: {
          language: language,
          word_timestamps: includeTimestamps,
          output_txt: false,
          output_srt: false,
          output_vtt: false
        }
      });

      if (transcript && transcript.length > 0) {
        console.log('✅ Transcription completed with whisper-node');
        return formatWhisperNodeOutput(transcript);
      }
    } catch (error) {
      console.warn('⚠️  whisper-node failed:', error.message);
    }
  }

  // Try nodejs-whisper as fallback
  if (nodejsWhisper) {
    try {
      console.log('🔄 Using nodejs-whisper for transcription...');
      
      const transcript = await nodejsWhisper.transcribe(audioPath, {
        language: language,
        model: model,
        timestamps: includeTimestamps
      });

      if (transcript) {
        console.log('✅ Transcription completed with nodejs-whisper');
        return formatNodejsWhisperOutput(transcript);
      }
    } catch (error) {
      console.warn('⚠️  nodejs-whisper failed:', error.message);
    }
  }

  // If all else fails, provide a helpful message
  throw new Error(`
❌ No working speech-to-text engine available.

To enable transcription, you need to install Whisper:
1. Install Python and pip
2. Run: pip install openai-whisper
3. Or install whisper.cpp: https://github.com/ggerganov/whisper.cpp

For now, the tool can only extract existing subtitles.
  `);
}

/**
 * Format whisper-node output to our standard format
 * @param {Array} transcript - Raw whisper-node output
 * @returns {Array} - Formatted transcript
 */
function formatWhisperNodeOutput(transcript) {
  if (!Array.isArray(transcript)) {
    // If it's a single text string, create a basic entry
    return [{
      text: transcript.toString(),
      offset: 0,
      duration: 0
    }];
  }

  return transcript.map((segment, index) => ({
    text: segment.speech || segment.text || segment,
    offset: (segment.start || segment.from || index * 5) * 1000, // Convert to ms
    duration: ((segment.end || segment.to || (index + 1) * 5) - (segment.start || segment.from || index * 5)) * 1000
  }));
}

/**
 * Format nodejs-whisper output to our standard format
 * @param {string|Array} transcript - Raw nodejs-whisper output
 * @returns {Array} - Formatted transcript
 */
function formatNodejsWhisperOutput(transcript) {
  if (typeof transcript === 'string') {
    // Split by sentences and create approximate timestamps
    const sentences = transcript.split(/[.!?]+/).filter(s => s.trim());
    return sentences.map((sentence, index) => ({
      text: sentence.trim(),
      offset: index * 5000, // 5 seconds per sentence (rough estimate)
      duration: 5000
    }));
  }

  if (Array.isArray(transcript)) {
    return transcript.map((segment, index) => ({
      text: segment.text || segment,
      offset: (segment.start || index * 5) * 1000,
      duration: (segment.duration || 5) * 1000
    }));
  }

  return [{
    text: transcript.toString(),
    offset: 0,
    duration: 0
  }];
}

/**
 * Clean up temporary files
 * @param {Array} filePaths - Paths to files to delete
 */
function cleanupFiles(filePaths) {
  console.log('\n🧹 Cleaning up temporary files...');
  filePaths.forEach(filePath => {
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        console.log(`🗑️  Deleted: ${path.basename(filePath)}`);
      }
    } catch (error) {
      console.warn(`⚠️  Could not delete ${filePath}:`, error.message);
    }
  });
}

/**
 * Get video information
 * @param {string} videoId - YouTube video ID
 * @returns {Promise<object>} - Video information
 */
async function getVideoInfo(videoId) {
  try {
    const info = await ytdl.getInfo(videoId);
    return {
      title: info.videoDetails.title,
      description: info.videoDetails.description,
      duration: parseInt(info.videoDetails.lengthSeconds),
      author: info.videoDetails.author.name,
      viewCount: parseInt(info.videoDetails.viewCount),
      uploadDate: info.videoDetails.uploadDate
    };
  } catch (error) {
    console.error('❌ Error getting video info:', error);
    throw error;
  }
}

module.exports = {
  downloadVideo,
  extractAudioToWav,
  transcribeAudio,
  cleanupFiles,
  getVideoInfo,
  formatWhisperNodeOutput,
  formatNodejsWhisperOutput
};