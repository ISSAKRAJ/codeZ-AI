const chatForm = document.getElementById('chat-form');
const userInput = document.getElementById('user-input');
const chatContainer = document.getElementById('chat-container');

const voiceBtn = document.getElementById('voice-btn');

// Configure marked options
marked.use({
    breaks: true,
    highlight: function (code, lang) {
        const language = hljs.getLanguage(lang) ? lang : 'plaintext';
        return hljs.highlight(code, { language }).value;
    }
});

// Adding Copy Button support to Marked renderer
const renderer = new marked.Renderer();
const originalCodeRenderer = renderer.code.bind(renderer);
renderer.code = (code, language, isEscaped) => {
    // We cannot easily inject HTML inside renderer return nicely without raw manipulation
    // So we will do DOM manipulation after render.
    return originalCodeRenderer(code, language, isEscaped);
};





// Voice Input Logic
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
if (SpeechRecognition) {
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.lang = 'en-US';

    voiceBtn.addEventListener('click', () => {
        if (voiceBtn.classList.contains('listening')) {
            recognition.stop();
        } else {
            recognition.start();
        }
    });

    recognition.onstart = () => {
        voiceBtn.classList.add('listening');
    };

    recognition.onend = () => {
        voiceBtn.classList.remove('listening');
    };

    recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        userInput.value = transcript;
        chatForm.requestSubmit(); // Auto send
    };
} else {
    voiceBtn.style.display = 'none'; // Hide if not supported
}

chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const message = userInput.value.trim();
    if (!message) return;

    // Add user message
    addMessage(message, 'user');
    userInput.value = '';

    // Show loading
    const loadingId = addLoading();

    try {
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ message })
        });

        const data = await response.json();

        // Remove loading
        removeLoading(loadingId);

        if (data.error) {
            addMessage(`Error: ${data.error}`, 'bot');
        } else {
            addMessage(data.response, 'bot');
        }

    } catch (error) {
        removeLoading(loadingId);
        addMessage(`Error: Could not connect to server.`, 'bot');
    }
});

function addMessage(text, sender) {
    const msgDiv = document.createElement('div');
    msgDiv.className = `message ${sender}`;

    // Avatar
    const avatar = document.createElement('div');
    avatar.className = 'avatar';
    avatar.innerHTML = sender === 'user' ? '👤' : '🤖';

    // Content
    const content = document.createElement('div');
    content.className = 'content';

    if (sender === 'bot') {
        content.innerHTML = marked.parse(text);
        // Inject Copy Buttons to pre blocks
        content.querySelectorAll('pre').forEach(pre => {
            const code = pre.querySelector('code').innerText;

            // Create Header wrapper
            const header = document.createElement('div');
            header.className = 'code-header';
            header.innerHTML = '<span>Code</span>';

            const copyBtn = document.createElement('button');
            copyBtn.className = 'copy-btn';
            copyBtn.innerHTML = '📋 Copy';
            copyBtn.onclick = () => {
                navigator.clipboard.writeText(code);
                copyBtn.innerHTML = '✅ Copied!';
                setTimeout(() => copyBtn.innerHTML = '📋 Copy', 2000);
            };

            header.appendChild(copyBtn);
            pre.parentNode.insertBefore(header, pre);
        });
    } else {
        content.textContent = text;
    }

    msgDiv.appendChild(avatar);
    msgDiv.appendChild(content);

    chatContainer.appendChild(msgDiv);
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

function addWelcomeMessage() {
    const msgDiv = document.createElement('div');
    msgDiv.className = 'message bot';
    msgDiv.innerHTML = `
        <div class="avatar">🤖</div>
        <div class="content"><p>Hello! I am your Computer Science AI Assistant. Ask me anything about algorithms, web dev, or browsers!</p></div>
    `;
    chatContainer.appendChild(msgDiv);
}

function addLoading() {
    const id = 'loading-' + Date.now();
    const msgDiv = document.createElement('div');
    msgDiv.className = 'message bot';
    msgDiv.id = id;

    const avatar = document.createElement('div');
    avatar.className = 'avatar';
    avatar.innerHTML = '🤖';

    const content = document.createElement('div');
    content.className = 'content';
    content.innerHTML = '<div class="loading-dots"><span></span><span></span><span></span></div>';

    msgDiv.appendChild(avatar);
    msgDiv.appendChild(content);
    chatContainer.appendChild(msgDiv);
    chatContainer.scrollTop = chatContainer.scrollHeight;

    return id;
}

function removeLoading(id) {
    const el = document.getElementById(id);
    if (el) el.remove();
}
