# 🎥 YouTube to Text Chrome Extension (Local)

Convert any YouTube video to text directly from your browser using your local PC's resources (GPU/CPU). This project bridges a Chrome Extension with a local Node.js server to run high-performance transcription using `faster-whisper`.

## 🚀 Features

-   **Direct Integration**: Adds a "Transcribe" button directly to the YouTube interface.
-   **Privacy & Speed**: Processes everything locally on your machine. No data is sent to external transcription services.
-   **High Performance**: Utilizes `faster-whisper` for near real-time transcription.
-   **Automatic Storage**: Saves transcription text files directly to your local drive.

## 🛠️ Architecture

1.  **Chrome Extension**: Injects a UI button into YouTube watch pages and sends the video URL to the local host.
2.  **Node.js Host**: An Express server that:
    -   Downloads audio via `yt-dlp`.
    -   Executes the transcription pipeline in your `tts` Conda environment.
    -   Returns the status and local file path to the extension.

## 📋 Prerequisites

-   **Node.js**: Installed and available in your PATH.
-   **yt-dlp**: Installed and available in your PATH (used for audio extraction).
-   **Conda Environment**: A conda environment named `tts` with `faster-whisper` installed.
-   **Transcription Script**: The script located at `C:\Users\chaij\.gemini\skills\audio-transcriber\scripts\transcribe.py`.

## ⚙️ Installation & Setup

### 1. Start the Local Host
Navigate to the host directory and start the server:
```powershell
cd "C:\Users\chaij\youtube-to-text-extension-host"
node server.js
```
*Note: The server must be running for the extension to work.*

### 2. Load the Chrome Extension
1.  Open Chrome and go to `chrome://extensions/`.
2.  Enable **Developer mode** (toggle in the top right).
3.  Click **Load unpacked**.
4.  Select the folder: `C:\Users\chaij\youtube-to-text-chrome-extension`.

## 📖 Usage

1.  Open any YouTube video.
2.  Locate the **📝 Transcribe** button (usually next to the "Like" button).
3.  Click the button. The icon will spin while processing.
4.  Once complete, a browser alert will show the beginning of the transcription.
5.  Find the full text file in: `C:\Users\chaij\gemini_you2text\text\`

## 📂 Project Structure

-   `youtube-to-text-extension-host/`: Node.js server code (`server.js`).
-   `youtube-to-text-chrome-extension/`: Extension manifest, content scripts, and styles.
-   `gemini_you2text/`: Default output directory for audio and text.
