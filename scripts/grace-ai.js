document.addEventListener('DOMContentLoaded', () => {
    const chatMessages = document.getElementById('chat-messages');
    const userInput = document.getElementById('user-input');
    const sendBtn = document.getElementById('send-btn');
    const voiceBtn = document.getElementById('voice-btn');
    const langSelect = document.getElementById('language-select');
    
    const avatarSrc = '../images file/grace-avatar.png';

    // Speech Recognition
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    let recognition;
    if (SpeechRecognition) {
        recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;

        recognition.onstart = () => {
            voiceBtn.classList.add('recording');
            userInput.placeholder = "Listening...";
        };

        let voiceTranscript = '';
        recognition.onresult = (event) => {
            voiceTranscript = '';
            for (let i = 0; i < event.results.length; ++i) {
                if (event.results[i].isFinal) {
                    voiceTranscript += event.results[i][0].transcript;
                }
            }
            userInput.value = voiceTranscript;
        };

        recognition.onend = () => {
            voiceBtn.classList.remove('recording');
            userInput.placeholder = "Type or speak to Grace...";
            
            if (voiceTranscript.trim()) {
                handleSend();
                voiceTranscript = ''; // Reset for next use
            }
        };
    }

    const langResponses = {
        'en': {
            greet: "Hi there! 👋 I'm Grace, your gentle companion. How are you feeling in this beautiful moment?",
            stress: "I hear you. Take a deep breath with me. In... and out. You're doing great.",
            default: "That's meaningful. Tell me more, I'm listening with an open heart. 🌸"
        },
        'hi': {
            greet: "नमस्ते! 👋 मैं ग्रेस हूँ। आप इस खूबसूरत पल में कैसा महसूस कर रहे हैं?",
            stress: "मैं आपकी बात समझ सकती हूँ। मेरे साथ एक गहरी साँस लें। अंदर... और बाहर। आप बहुत अच्छा कर रहे हैं।",
            default: "यह बहुत महत्वपूर्ण है। मुझे और बताएं, मैं पूरे दिल से सुन रही हूँ। 🌸"
        },
        'es': {
            greet: "¡Hola! 👋 Soy Grace, tu compañera. ¿Cómo te sientes en este hermoso momento?",
            stress: "Te escucho. Respira profundo conmigo. Inhala... y exhala. Lo estás haciendo genial.",
            default: "Eso es significativo. Cuéntame más, te escucho con el corazón abierto. 🌸"
        },
        'fr': {
            greet: "Salut! 👋 Je suis Grace. Comment te sens-tu en ce beau moment?",
            stress: "Je t'entends. Respire profondément avec moi. Inspirez... et expirez. Tu es génial.",
            default: "C'est significatif. Dis-m'en plus, je t'écoute avec un cœur ouvert. 🌸"
        },
        'de': {
            greet: "Hallo! 👋 Ich bin Grace. Wie fühlst du dich in diesem schönen Moment?",
            stress: "Ich höre dich. Atme tief mit mir ein. Ein... und aus. Du machst das toll.",
            default: "Das ist bedeutungsvoll. Erzähl mir mehr, ich höre dir mit offenem Herzen zu. 🌸"
        },
        'ja': {
            greet: "こんにちは！ 👋 私はグレースです。この素晴らしい瞬間に、どのような気分ですか？",
            stress: "分かります。私と一緒に深呼吸をしましょう。吸って...吐いて。あなたは素晴らしいです。",
            default: "それは意味のあることです。もっと教えてください、心を開いて聞いています。 🌸"
        }
    };

    function addMessage(text, isUser = false) {
        const wrapper = document.createElement('div');
        wrapper.className = `message-wrapper ${isUser ? 'msg-user' : 'msg-bot'}`;
        
        const bubble = document.createElement('div');
        bubble.className = `message ${isUser ? 'user' : 'bot'}`;
        bubble.innerText = text;

        wrapper.appendChild(bubble);
        chatMessages.appendChild(wrapper);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    async function handleSend() {
        const text = userInput.value.trim();
        if (!text) return;

        addMessage(text, true);
        userInput.value = '';

        // Typing indicator
        const typingWrapper = document.createElement('div');
        typingWrapper.className = 'message-wrapper msg-bot';
        typingWrapper.innerHTML = `
            <div class="message bot" style="opacity: 0.7;">Grace is thinking...</div>
        `;
        chatMessages.appendChild(typingWrapper);
        chatMessages.scrollTop = chatMessages.scrollHeight;

        try {
            const languageName = langSelect.options[langSelect.selectedIndex].text;
            const data = await window.api.request('/api/chatbot', {
                method: 'POST',
                body: { 
                    message: text,
                    language: languageName
                }
            });
            
            chatMessages.removeChild(typingWrapper);
            addMessage(data.reply || "I'm here to listen. Tell me more.");
        } catch (err) {
            console.error('Grace AI Error:', err);
            chatMessages.removeChild(typingWrapper);
            
            // Fallback to local logic if API fails
            const lang = langSelect.value.split('-')[0];
            const r = langResponses[lang] || langResponses.en;
            const inputLower = text.toLowerCase();
            
            let response = r.default;
            if (inputLower.includes('hi') || inputLower.includes('hello') || inputLower.includes('नमस्ते') || inputLower.includes('hola')) response = r.greet;
            else if (inputLower.includes('stress') || inputLower.includes('anxious') || inputLower.includes('sad')) response = r.stress;
            
            addMessage(response);
        }
    }

    sendBtn.addEventListener('click', handleSend);
    userInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') handleSend(); });

    voiceBtn.addEventListener('click', () => {
        if (recognition) {
            recognition.lang = langSelect.value;
            recognition.start();
        } else alert("Voice recognition not supported.");
    });

    userInput.focus();
});
