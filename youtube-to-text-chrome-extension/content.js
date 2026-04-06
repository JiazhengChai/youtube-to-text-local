(function() {
    console.log("YouTube to Text Local extension active.");

    const LOCAL_HOST = "http://localhost:3000/api/transcribe";

    function injectButton() {
        if (document.getElementById('yt-to-text-btn')) return;

        // Try to find the button container
        const container = document.querySelector('#top-level-buttons-computed');
        if (!container) {
            // Fallback: try again in a bit
            setTimeout(injectButton, 1000);
            return;
        }

        const btn = document.createElement('button');
        btn.id = 'yt-to-text-btn';
        btn.className = 'style-scope ytd-menu-renderer';
        btn.innerHTML = `
            <span class="yt-to-text-icon">📝</span>
            <span class="yt-to-text-text">Transcribe</span>
        `;
        
        btn.addEventListener('click', () => {
            const url = window.location.href;
            handleTranscription(url, btn);
        });

        container.appendChild(btn);
    }

    async function handleTranscription(url, btn) {
        const textSpan = btn.querySelector('.yt-to-text-text');
        const originalText = textSpan.innerText;
        
        try {
            textSpan.innerText = "Processing...";
            btn.disabled = true;
            btn.classList.add('loading');

            const response = await fetch(LOCAL_HOST, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ url })
            });

            const data = await response.json();

            if (response.ok) {
                textSpan.innerText = "Done!";
                console.log("Transcription successful:", data);
                alert("Transcription complete!\nSaved to: " + data.file + "\n\nFirst 100 chars:\n" + data.text.substring(0, 100) + "...");
            } else {
                throw new Error(data.error || "Unknown error");
            }
        } catch (error) {
            console.error("Transcription failed:", error);
            alert("Transcription failed: " + error.message);
            textSpan.innerText = "Error";
        } finally {
            setTimeout(() => {
                textSpan.innerText = originalText;
                btn.disabled = false;
                btn.classList.remove('loading');
            }, 3000);
        }
    }

    // Use a MutationObserver to handle dynamic page changes
    const observer = new MutationObserver((mutations) => {
        injectButton();
    });

    observer.observe(document.body, { childList: true, subtree: true });

    // Initial injection
    injectButton();
})();
