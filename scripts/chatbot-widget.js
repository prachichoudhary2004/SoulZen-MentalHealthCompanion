(function(){
  var container = document.createElement('div');
  container.id = 'sz-chatbot';
  container.innerHTML = `
    <style>
      :root{--grace-pink:#ffc0cb;--grace-pink-dark:#ffb6c1;--grace-pink-light:#ffe0ec;}
      #sz-chatbot{position:fixed;right:20px;bottom:20px;z-index:9999;font-family: 'Segoe UI', sans-serif;}
      
      #sz-chat-toggle{
        background: linear-gradient(135deg, var(--grace-pink) 0%, var(--grace-pink-light) 100%);
        color: white; border: none; border-radius: 50%; width: 60px; height: 60px;
        box-shadow: 0 8px 25px rgba(255, 192, 203, 0.4);
        cursor: pointer; transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        display: flex; align-items: center; justify-content: center;
        font-size: 1.5rem; animation: float 3s ease-in-out infinite;
      }
      #sz-chat-toggle:hover { 
        transform: translateY(-5px) scale(1.1); 
        background: linear-gradient(135deg, var(--grace-pink-dark) 0%, var(--grace-pink) 100%);
        box-shadow: 0 12px 35px rgba(255, 192, 203, 0.6);
      }
      
      @keyframes float {
        0%, 100% { transform: translateY(0px); }
        50% { transform: translateY(-10px); }
      }

      #sz-chat-panel {
        display: none; position: fixed; right: 20px; bottom: 85px; width: 300px; height: 400px;
        background: rgba(255, 240, 245, 0.95); backdrop-filter: blur(20px);
        border-radius: 20px; border: 1px solid rgba(255, 220, 230,0.3);
        box-shadow: 0 15px 40px rgba(255, 192, 203, 0.2); overflow: hidden;
        flex-direction: column; animation: panelIn 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
      }
      @keyframes panelIn { from { opacity:0; transform: translateY(30px) scale(0.9); } to { opacity:1; transform: translateY(0) scale(1); } }

      #sz-chat-header {
        background: linear-gradient(135deg, var(--grace-pink) 0%, var(--grace-pink-dark) 100%);
        color: white; padding: 12px 15px; display: flex; justify-content: center; align-items: center;
        font-size: 0.9rem;
      }
      #sz-chat-body { flex: 1; padding: 15px; overflow-y: auto; display: flex; flex-direction: column; gap: 12px; }
      #sz-chat-input-area { padding: 15px; border-top: 1px solid rgba(0,0,0,0.05); display: flex; gap: 10px; }
      #sz-chat-input-area input { 
        flex: 1; border: 1px solid rgba(0,0,0,0.1); border-radius: 20px; padding: 8px 15px; outline: none;
        transition: all 0.3s ease;
      }
      #sz-chat-input-area input:focus { border-color: var(--grace-pink); box-shadow: 0 0 10px rgba(255, 192, 203, 0.2); }
      #sz-chat-send { background: var(--grace-pink); color: white; border: none; border-radius: 50%; width: 35px; height: 35px; cursor: pointer; transition: all 0.3s ease; }
      #sz-chat-send:hover { background: var(--grace-pink-dark); transform: scale(1.1); }

      .sz-msg { max-width: 80%; padding: 8px 12px; border-radius: 16px; font-size: 0.85rem; line-height: 1.3; }
      .sz-msg-bot { align-self: flex-start; background: rgba(255, 255, 255, 0.8); color: #333; border-bottom-left-radius: 5px; box-shadow: 0 2px 5px rgba(255, 192, 203, 0.1); }
      .sz-msg-user { align-self: flex-end; background: var(--grace-pink); color: white; border-bottom-right-radius: 5px; }
    </style>
    <button id='sz-chat-toggle'><i class="fas fa-comments"></i></button>
    <div id='sz-chat-panel'>
      <div id='sz-chat-header'>
        <div style="font-weight: 700; font-size: 0.9rem;">Grace AI</div>
      </div>
      <div id='sz-chat-body'></div>
      <div id='sz-chat-input-area'>
        <input type='text' id='sz-msg-input' placeholder='Type a message...' autocomplete="off"/>
        <button id='sz-chat-send'><i class="fas fa-paper-plane"></i></button>
      </div>
    </div>
  `;
  document.body.appendChild(container);

  var toggle = container.querySelector('#sz-chat-toggle');
  var panel = container.querySelector('#sz-chat-panel');
  var body = container.querySelector('#sz-chat-body');
  var input = container.querySelector('#sz-msg-input');
  var sendBtn = container.querySelector('#sz-chat-send');

  var isOpen = false;
  toggle.addEventListener('click', function(){
    isOpen = !isOpen;
    panel.style.display = isOpen ? 'flex' : 'none';
    if(isOpen && body.childElementCount === 0) {
      addMessage("Hi! I'm Grace. How are you feeling today? 🌸", false);
    }
  });

  
  function addMessage(text, isUser){
    var msg = document.createElement('div');
    msg.className = 'sz-msg ' + (isUser ? 'sz-msg-user' : 'sz-msg-bot');
    msg.textContent = text;
    body.appendChild(msg);
    body.scrollTop = body.scrollHeight;
  }

  async function handleSend(){
    var text = input.value.trim();
    if(!text) return;
    input.value = '';
    addMessage(text, true);

    // Typing indicator placeholder
    var typingMsg = document.createElement('div');
    typingMsg.className = 'sz-msg sz-msg-bot';
    typingMsg.textContent = '...';
    body.appendChild(typingMsg);
    body.scrollTop = body.scrollHeight;

    try {
      const response = await fetch('http://localhost:4000/api/chatbot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text })
      });
      
      const data = await response.json();
      body.removeChild(typingMsg);
      addMessage(data.reply || "I'm here to listen. Tell me more.", false);
    } catch (err) {
      console.error('Chatbot error:', err);
      body.removeChild(typingMsg);
      
      // Fallback if API fails
      var replies = [
        "I hear you. Tell me more about that.",
        "That's interesting. How does it make you feel?",
        "I'm here to listen. Go on...",
        "I understand. What else is on your mind?"
      ];
      addMessage(replies[Math.floor(Math.random() * replies.length)], false);
    }
  }

  sendBtn.addEventListener('click', handleSend);
  input.addEventListener('keypress', (e) => { if(e.key==='Enter') handleSend(); });
})();
