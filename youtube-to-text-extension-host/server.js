const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const { exec } = require('child_process');
const path = require('path');
const fs = require('fs');

const app = express();
const port = 3000;

app.use(cors());
app.use(bodyParser.json());

const AUDIO_DIR = path.join('C:', 'Users', 'chaij', 'gemini_you2text', 'audio');
const TEXT_DIR = path.join('C:', 'Users', 'chaij', 'gemini_you2text', 'text');
const TRANSCRIBE_SCRIPT = path.join('C:', 'Users', 'chaij', '.gemini', 'skills', 'audio-transcriber', 'scripts', 'transcribe.py');
const CACHE_FILE = path.join(__dirname, 'cache.json');

// Ensure directories exist
if (!fs.existsSync(AUDIO_DIR)) fs.mkdirSync(AUDIO_DIR, { recursive: true });
if (!fs.existsSync(TEXT_DIR)) fs.mkdirSync(TEXT_DIR, { recursive: true });

// Load cache
let cache = {};
if (fs.existsSync(CACHE_FILE)) {
    try {
        cache = JSON.parse(fs.readFileSync(CACHE_FILE, 'utf8'));
    } catch (e) {
        console.error("Failed to load cache:", e);
    }
}

function saveCache() {
    fs.writeFileSync(CACHE_FILE, JSON.stringify(cache, null, 2));
}

app.post('/api/transcribe', (req, res) => {
    const { url } = req.body;
    if (!url) {
        return res.status(400).json({ error: 'URL is required' });
    }

    // Check Cache
    if (cache[url]) {
        const cachedFilePath = cache[url];
        if (fs.existsSync(cachedFilePath)) {
            console.log(`Cache hit for: ${url}`);
            const transcription = fs.readFileSync(cachedFilePath, 'utf8');
            return res.json({
                message: 'Transcription successful (from cache)',
                file: cachedFilePath,
                text: transcription
            });
        } else {
            console.log(`Cache entry found for ${url} but file is missing. Reprocessing...`);
            delete cache[url];
            saveCache();
        }
    }

    console.log(`Received transcription request for: ${url}`);

    // Step 1: Download audio
    const tempId = Date.now();
    const audioFileTemplate = path.join(AUDIO_DIR, `yt_audio_${tempId}.%(ext)s`);
    const ytdlpCommand = `yt-dlp -x --audio-format mp3 -o "${audioFileTemplate}" "${url}"`;

    console.log(`Running: ${ytdlpCommand}`);
    exec(ytdlpCommand, (err, stdout, stderr) => {
        if (err) {
            console.error(`yt-dlp error: ${stderr}`);
            return res.status(500).json({ error: 'Failed to download audio', details: stderr });
        }

        const audioFiles = fs.readdirSync(AUDIO_DIR).filter(f => f.startsWith(`yt_audio_${tempId}`));
        if (audioFiles.length === 0) {
            return res.status(500).json({ error: 'Audio file not found after download' });
        }
        const audioPath = path.join(AUDIO_DIR, audioFiles[0]);

        console.log(`Downloaded audio to: ${audioPath}`);

        // Step 2: Transcribe
        const transcribeCommand = `conda run --no-capture-output -n tts python "${TRANSCRIBE_SCRIPT}" "${audioPath}" --device cuda --precision float16 --output_dir "${TEXT_DIR}"`;
        console.log(`Running: ${transcribeCommand}`);

        exec(transcribeCommand, (tErr, tStdout, tStderr) => {
            if (tErr) {
                console.warn(`CUDA transcription command returned an error code, checking if file was created anyway...`);
                if (checkAndFinalize(audioPath, res, url)) return;

                console.warn(`CUDA transcription failed, falling back to CPU: ${tStderr}`);
                const fallbackCommand = `conda run --no-capture-output -n tts python "${TRANSCRIBE_SCRIPT}" "${audioPath}" --device cpu --precision int8 --output_dir "${TEXT_DIR}"`;
                console.log(`Running Fallback: ${fallbackCommand}`);
                
                exec(fallbackCommand, (fErr, fStdout, fStderr) => {
                    if (fErr) {
                        if (checkAndFinalize(audioPath, res, url)) return;
                        console.error(`Fallback transcription failed: ${fStderr}`);
                        return res.status(500).json({ error: 'Failed to transcribe (both CUDA and CPU)', details: fStderr });
                    }
                    finalizeTranscription(audioPath, res, url);
                });
            } else {
                finalizeTranscription(audioPath, res, url);
            }
        });
    });
});

function checkAndFinalize(audioPath, res, originalUrl) {
    const baseName = path.basename(audioPath, path.extname(audioPath));
    const transcriptionFile = path.join(TEXT_DIR, `${baseName}_transcription.txt`);
    if (fs.existsSync(transcriptionFile)) {
        console.log(`Transcription file found despite error code. Success.`);
        finalizeTranscription(audioPath, res, originalUrl);
        return true;
    }
    return false;
}

function finalizeTranscription(audioPath, res, originalUrl) {
    console.log(`Transcription completed.`);
    const baseName = path.basename(audioPath, path.extname(audioPath));
    const transcriptionFile = path.join(TEXT_DIR, `${baseName}_transcription.txt`);

    if (fs.existsSync(transcriptionFile)) {
        const transcription = fs.readFileSync(transcriptionFile, 'utf8');
        
        // Update Cache
        if (originalUrl) {
            cache[originalUrl] = transcriptionFile;
            saveCache();
        }

        res.json({
            message: 'Transcription successful',
            file: transcriptionFile,
            text: transcription
        });
    } else {
        res.status(500).json({ error: 'Transcription file not found' });
    }
}

app.listen(port, () => {
    console.log(`YouTube to Text host listening at http://localhost:${port}`);
});
