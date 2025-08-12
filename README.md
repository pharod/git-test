# YouTube Subtitle Extractor

A Node.js script that extracts subtitles/captions from YouTube videos and saves them in multiple formats (TXT, JSON, SRT).

## Features

- ✅ Extract subtitles from any YouTube video with captions enabled
- 📄 Multiple output formats: TXT (human-readable), JSON (raw data), SRT (subtitle file)
- ⏰ Timestamp support for all formats
- 🔍 Automatic video ID extraction from various YouTube URL formats
- 🛡️ Comprehensive error handling and validation
- 📱 Command-line interface with helpful usage instructions
- 🎯 Preview of extracted subtitles in the terminal

## Installation

1. Clone or download this repository
2. Install dependencies:

```bash
npm install
```

## Usage

### Basic Usage

```bash
# Extract subtitles as readable text (default)
node index.js "https://youtu.be/TGiQyWqfNbg"

# Or using npm script
npm start "https://youtu.be/TGiQyWqfNbg"
```

### Different Output Formats

```bash
# Save as JSON (raw transcript data)
node index.js "https://youtu.be/TGiQyWqfNbg" json

# Save as SRT subtitle file
node index.js "https://youtu.be/TGiQyWqfNbg" srt

# Save as readable text with timestamps
node index.js "https://youtu.be/TGiQyWqfNbg" txt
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

## Requirements

- Node.js (version 12 or higher)
- Internet connection
- YouTube video must have captions/subtitles enabled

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

## Dependencies

- `youtube-transcript`: For fetching YouTube video transcripts
- `ytdl-core`: For YouTube video information and validation

## License

MIT License

## Notes

- This tool only works with videos that have captions/subtitles enabled
- Some videos may have auto-generated captions while others have manually created ones
- The quality and accuracy of extracted text depends on the original caption quality
- Rate limiting may apply for excessive requests to YouTube's servers