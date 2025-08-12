# YouTube Subtitle Extractor (Enhanced)

A powerful Node.js script that extracts subtitles/captions from YouTube videos. When subtitles aren't available, it automatically downloads the video, extracts audio, and generates transcripts using AI speech-to-text technology.

## 🚀 Features

### Core Functionality
- ✅ Extract existing subtitles from YouTube videos with captions
- 🎙️ **NEW**: Automatic speech-to-text transcription when subtitles aren't available
- 📥 Smart fallback: tries existing subtitles first, then transcription
- 🔄 Video download and audio extraction capabilities

### Output & Formats
- 📄 Multiple output formats: TXT (human-readable), JSON (raw data), SRT (subtitle file)
- ⏰ Timestamp preservation for all formats
- 🎯 Preview of extracted subtitles in the terminal

### Advanced Features
- 🌍 Multi-language transcription support
- 🧠 Multiple AI model sizes (tiny, base, small, medium, large)
- 🔍 Automatic video ID extraction from various YouTube URL formats
- 🛡️ Comprehensive error handling and validation
- 📱 Enhanced command-line interface with multiple options
- 🧹 Automatic cleanup of temporary files
- 📁 Option to keep downloaded audio files

## 🔧 Installation

### Prerequisites
- Node.js (version 14 or higher)
- FFmpeg (for audio processing)
- Internet connection

### Install FFmpeg
**Windows:** Download from [ffmpeg.org](https://ffmpeg.org/download.html)  
**macOS:** `brew install ffmpeg`  
**Linux:** `sudo apt install ffmpeg` (Ubuntu/Debian) or `sudo yum install ffmpeg` (CentOS/RHEL)

### Install the Project
1. Clone or download this repository
2. Install dependencies:

```bash
npm install
```

### Speech-to-Text Setup (Optional)
For automatic transcription when subtitles aren't available, install Whisper:

```bash
# Option 1: Install OpenAI Whisper (Python required)
pip install openai-whisper

# Option 2: Try the Node.js bindings (may require additional setup)
# The project will automatically detect available engines
```

## 📖 Usage

### Basic Usage

```bash
# Extract subtitles (tries existing subtitles first, then transcription)
node index.js "https://youtu.be/TGiQyWqfNbg"

# Or using npm script
npm start "https://youtu.be/TGiQyWqfNbg"
```

### Output Formats

```bash
# Save as readable text with timestamps (default)
node index.js "https://youtu.be/TGiQyWqfNbg" txt

# Save as JSON (raw transcript data with timing)
node index.js "https://youtu.be/TGiQyWqfNbg" json

# Save as SRT subtitle file
node index.js "https://youtu.be/TGiQyWqfNbg" srt
```

### Advanced Options

```bash
# Force transcription even if subtitles exist
node index.js "https://youtu.be/TGiQyWqfNbg" txt --force-transcribe

# Transcribe in different language
node index.js "https://youtu.be/TGiQyWqfNbg" srt --language=es

# Use different AI model size (tiny, base, small, medium, large)
node index.js "https://youtu.be/TGiQyWqfNbg" json --model=small

# Keep temporary audio files after processing
node index.js "https://youtu.be/TGiQyWqfNbg" txt --keep-files

# Combine multiple options
node index.js "https://youtu.be/TGiQyWqfNbg" srt --force-transcribe --language=fr --model=medium --keep-files
```

### Supported URL Formats

The script supports various YouTube URL formats:
- `https://www.youtube.com/watch?v=TGiQyWqfNbg`
- `https://youtu.be/TGiQyWqfNbg`
- `https://youtu.be/TGiQyWqfNbg?si=PinwPl5hadRxv-d4`
- `https://youtube.com/watch?v=TGiQyWqfNbg`

## Output Formats

### TXT Format (Default)
Human-readable format with timestamps:
```
[00:15] Welcome to this tutorial
[00:18] Today we'll learn about...
[00:25] First, let's start with...
```

### JSON Format
Raw transcript data for programmatic use:
```json
[
  {
    "text": "Welcome to this tutorial",
    "duration": 3000,
    "offset": 15000
  }
]
```

### SRT Format
Standard subtitle format for video players:
```
1
00:00:15,000 --> 00:00:18,000
Welcome to this tutorial

2
00:00:18,000 --> 00:00:25,000
Today we'll learn about...
```

## ⚙️ How It Works

1. **Smart Detection**: First tries to fetch existing YouTube subtitles/captions
2. **Automatic Fallback**: If no subtitles found, downloads video audio
3. **Audio Processing**: Converts audio to optimal format for speech recognition
4. **AI Transcription**: Uses Whisper AI models to generate accurate transcripts
5. **Format Output**: Saves results in your chosen format with timestamps
6. **Cleanup**: Automatically removes temporary files (unless `--keep-files` is used)

## 📋 Requirements

### Essential
- Node.js (version 14 or higher)
- FFmpeg installed and accessible
- Internet connection

### For Transcription (when subtitles aren't available)
- Python 3.7+ with pip
- OpenAI Whisper installed (`pip install openai-whisper`)
- Sufficient disk space for temporary audio files
- Processing power for AI transcription (larger models need more resources)

## Error Handling

The script provides helpful error messages for common issues:

- **Invalid URL**: Checks if the provided URL is a valid YouTube link
- **No Video ID**: Validates that a video ID can be extracted from the URL
- **No Transcript**: Informs if the video doesn't have captions available
- **Disabled Transcripts**: Notifies if the video owner has disabled captions
- **Video Unavailable**: Handles cases where the video is private or deleted

## Examples

### Extract subtitles from the provided test video:
```bash
node index.js "https://youtu.be/TGiQyWqfNbg?si=PinwPl5hadRxv-d4"
```

### Get help and usage information:
```bash
node index.js
```

This will display:
```
🎬 YouTube Subtitle Extractor
Usage: node index.js <youtube_url> [format]

Arguments:
  youtube_url  YouTube video URL
  format       Output format: txt (default), json, srt

Examples:
  node index.js "https://youtu.be/TGiQyWqfNbg"
  node index.js "https://youtu.be/TGiQyWqfNbg" srt
  npm start "https://youtu.be/TGiQyWqfNbg" json
```

## 📦 Dependencies

### Core Dependencies
- `youtube-transcript`: Fetches existing YouTube video transcripts
- `ytdl-core`: Downloads YouTube videos and extracts metadata
- `fluent-ffmpeg`: Audio processing and format conversion
- `whisper-node`: Node.js bindings for OpenAI Whisper (speech-to-text)
- `nodejs-whisper`: Alternative Whisper implementation
- `axios`: HTTP client for API requests

### System Dependencies
- **FFmpeg**: Required for audio processing
- **Python + Whisper**: Required for AI transcription when subtitles aren't available

## License

MIT License

## 📝 Notes

### Subtitle Extraction
- Works with any YouTube video that has captions/subtitles enabled
- Supports both auto-generated and manually created captions
- Quality depends on the original caption accuracy

### AI Transcription
- **NEW**: Works with videos that have NO subtitles available
- Requires additional setup (Python + Whisper)
- Processing time depends on video length and model size
- Larger models (medium, large) provide better accuracy but require more resources
- Audio quality affects transcription accuracy

### Performance & Limitations
- First run may be slower as AI models download
- Transcription is CPU-intensive (can use multiple cores)
- Rate limiting may apply for YouTube downloads
- Temporary files can use significant disk space for long videos

### Supported Languages (for AI transcription)
English, Spanish, French, German, Italian, Portuguese, Russian, Japanese, Korean, Chinese, Arabic, Turkish, Hindi, and many more. Use `--language=LANG` where LANG is the ISO language code.