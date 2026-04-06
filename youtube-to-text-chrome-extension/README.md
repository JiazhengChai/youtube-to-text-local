# YouTube to Text Chrome Extension (Local)

This extension adds a "Transcribe" button to YouTube watch pages.
It communicates with a local Node.js server to download audio and transcribe it using Whisper.

## Setup Instructions

1.  **Local Server**:
    -   Navigate to `C:\Users\chaij\youtube-to-text-extension-host`.
    -   Run `node server.js`.
    -   Keep this terminal open while using the extension.

2.  **Chrome Extension**:
    -   Open Google Chrome and navigate to `chrome://extensions/`.
    -   Enable **Developer mode** (top right corner).
    -   Click **Load unpacked**.
    -   Select the folder `C:\Users\chaij\youtube-to-text-chrome-extension`.

3.  **Usage**:
    -   Go to any YouTube video (watch page).
    -   Look for the **📝 Transcribe** button near the "Like/Share" buttons.
    -   Click it and wait for the transcription to complete.
    -   The result will be saved in `C:\Users\chaij\gemini_you2text\text\`.

## Dependencies
-   `node.js`
-   `yt-dlp` (in PATH)
-   Conda environment `tts` with `faster-whisper`
-   Existing transcription script: `C:\Users\chaij\.gemini\skills\audio-transcriber\scripts\transcribe.py`
