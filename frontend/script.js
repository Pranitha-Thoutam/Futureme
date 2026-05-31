/* --- Intersection Observer for Scroll Animations --- */
const observerOptions = {
    root: null,
    threshold: 0.1,
    rootMargin: "0px 0px -50px 0px"
};

const observer = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('active');
            observer.unobserve(entry.target); // Trigger animation once
        }
    });
}, observerOptions);

document.querySelectorAll('.reveal').forEach(element => {
    observer.observe(element);
});

/* --- Application State --- */
let activeUserProfile = null;
let activeChatHistory = [];
let currentGeneratedData = null; // Store for copying

/* --- Form Generation Logic --- */
async function generateFutureMe(event) {
    event.preventDefault();

    // Elements
    const submitBtn = document.getElementById('submit-btn');
    const formError = document.getElementById('form-error');
    const loadingState = document.getElementById('loading-state');
    const resultState = document.getElementById('result-state');
    const loadingTextLabel = document.getElementById('loading-text-label');

    // Inputs
    const name = document.getElementById('username').value.trim();
    const age = parseInt(document.getElementById('age').value);
    const goal = document.getElementById('goal').value.trim();
    const struggle = document.getElementById('struggle').value.trim();
    const timeline = document.getElementById('timeline').value.trim();
    const tone = document.getElementById('tone').value;

    // Reset States
    formError.style.display = 'none';
    resultState.style.display = 'none';

    // Simple Client-side validation
    if (!name || !age || !goal || !struggle || !timeline || !tone) {
        showError("Please accurately fill all trajectory coordinate parameters before transmission.");
        return;
    }

    // Disable action buttons and show premium loading state
    submitBtn.disabled = true;
    loadingState.style.display = 'block';
    loadingTextLabel.innerText = "Syncing quantum coordinates...";
    
    // Smooth scroll down to loader
    loadingState.scrollIntoView({ behavior: 'smooth', block: 'center' });

    // Rotate loading text tags for premium micro-interaction
    const loadingTexts = [
        "Syncing quantum coordinates...",
        "Simulating one-year trajectory...",
        "Synthesizing advice parameters...",
        "Opening Future Proximity Loop..."
    ];
    let loadIndex = 0;
    const textInterval = setInterval(() => {
        loadIndex = (loadIndex + 1) % loadingTexts.length;
        loadingTextLabel.innerText = loadingTexts[loadIndex];
    }, 1500);

    try {
        const response = await fetch('/api/generate-futureme', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                name: name,
                age: age.toString(),
                goal: goal,
                struggle: struggle,
                oneYearVision: timeline,
                tone: tone
            })
        });

        clearInterval(textInterval);
        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.error || "FutureMe could not respond right now. Try again.");
        }

        // Store active data for chat context
        activeUserProfile = {
            name: name,
            age: age,
            goal: goal,
            struggle: struggle,
            oneYearVision: timeline,
            tone: tone
        };
        currentGeneratedData = result.data;
        activeChatHistory = []; // Reset history

        // Populate Result Fields
        document.getElementById('dynamic-message').innerText = `“${result.data.message}”`;
        document.getElementById('dynamic-identity').innerText = result.data.futureIdentity;
        document.getElementById('dynamic-habit').innerText = result.data.habit;
        document.getElementById('dynamic-warning').innerText = result.data.warning;
        document.getElementById('dynamic-mantra').innerText = result.data.mantra;

        // Populate Moves
        const movesList = document.getElementById('dynamic-moves');
        movesList.innerHTML = '';
        result.data.nextMoves.forEach(move => {
            const li = document.createElement('li');
            li.innerText = move;
            movesList.appendChild(li);
        });

        // Transition out loader and in result
        loadingState.style.display = 'none';
        resultState.style.display = 'block';
        resultState.scrollIntoView({ behavior: 'smooth', block: 'start' });

        // Enable Chat Proximity Mode
        initializeChatProximity(result.data);

        triggerToast("✨ FutureMe blueprint transmitted successfully!");

    } catch (err) {
        clearInterval(textInterval);
        loadingState.style.display = 'none';
        showError(err.message || "FutureMe could not respond right now. Try again.");
        submitBtn.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } finally {
        submitBtn.disabled = false;
    }
}

// Display error safely
function showError(msg) {
    const formError = document.getElementById('form-error');
    formError.innerText = msg;
    formError.style.display = 'block';
}

/* --- Clipboard Copy Utilities --- */
function copyFutureMeResult() {
    if (!currentGeneratedData || !activeUserProfile) {
        triggerToast("⚠️ No active FutureMe blueprint found to copy.");
        return;
    }

    const data = currentGeneratedData;
    const profile = activeUserProfile;

    const copyText = `🚀 FUTUREME BLUEPRINT BY NITISH'S FOUNDER LABS
==================================================
TRAJECTORY COORDINATES:
• Name: ${profile.name} (Age: ${profile.age})
• Goal: ${profile.goal}
• Struggle: ${profile.struggle}
• One-Year Vision: ${profile.oneYearVision}
• Tone: ${profile.tone}

==================================================
FUTURE IDENTITY SUMMARY:
👉 ${data.futureIdentity}

==================================================
MESSAGE FROM YOUR FUTURE SELF:
"${data.message}"

==================================================
NEXT 3 STRATEGIC MOVES:
1. ${data.nextMoves[0]}
2. ${data.nextMoves[1]}
3. ${data.nextMoves[2]}

==================================================
ONE DAILY HABIT:
⚡ ${data.habit}

==================================================
FUTURE WARNING:
⚠️ ${data.warning}

==================================================
DAILY MANTRA:
🔑 "${data.mantra}"

==================================================
Generated on FutureMe (Live Sunday Build)`;

    navigator.clipboard.writeText(copyText)
        .then(() => {
            triggerToast("📋 Copied full future blueprint to clipboard!");
        })
        .catch(err => {
            console.error("Clipboard copy failed:", err);
            triggerToast("❌ Failed to copy automatically. Try highlighting the text manually.");
        });
}

/* --- Scroll and Focus Proximity Chat --- */
function scrollToChat() {
    const chatSection = document.getElementById('chat');
    chatSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    
    setTimeout(() => {
        const chatInput = document.getElementById('chat-input');
        if (chatInput && !chatInput.disabled) {
            chatInput.focus();
        }
    }, 800);
}

/* --- Scroll Back to Form --- */
function regenerateFutureMe() {
    const formSection = document.getElementById('create');
    formSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    triggerToast("✨ Readjust your configuration variables.");
}

/* --- Dynamic Proximity Chat Logic --- */
function initializeChatProximity(data) {
    const chatMessages = document.getElementById('chat-messages');
    const chatInput = document.getElementById('chat-input');
    const chatSendBtn = document.getElementById('chat-send-btn');
    const connStatus = document.getElementById('chat-connection-status');
    const agentTitle = document.getElementById('chat-agent-title');

    // Remove instruction text
    const fallbackInstruction = document.getElementById('chat-fallback-instruction');
    if (fallbackInstruction) {
        fallbackInstruction.remove();
    }

    // Enable chat inputs
    chatInput.disabled = false;
    chatSendBtn.disabled = false;

    // Reset Title and Connection Active Indicator
    agentTitle.innerText = `${activeUserProfile.name}'s FutureMe Proximity Link`;
    connStatus.innerText = `• Quantum Link Synced (${activeUserProfile.tone} Mode)`;
    connStatus.style.color = '#10b981';

    // Clear previous elements
    chatMessages.innerHTML = '';

    // Inject Welcome Message from FutureMe
    appendChatBubble('futureme', data.message);
    activeChatHistory.push({ role: 'futureme', message: data.message });
}

// Append Chat Message Bubble to chat body container
function appendChatBubble(role, message) {
    const chatMessages = document.getElementById('chat-messages');
    
    const bubble = document.createElement('div');
    bubble.classList.add('chat-bubble');
    bubble.classList.add(role === 'user' ? 'bubble-user' : 'bubble-future');
    bubble.innerText = message;

    chatMessages.appendChild(bubble);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Send Message Flow
async function sendChatMessage(event) {
    event.preventDefault();

    const chatInput = document.getElementById('chat-input');
    const chatSendBtn = document.getElementById('chat-send-btn');
    const typingIndicator = document.getElementById('chat-typing-indicator');

    const question = chatInput.value.trim();
    if (!question || !activeUserProfile) return;

    // Render User message
    appendChatBubble('user', question);
    chatInput.value = '';

    // Lock UI and show loader bubble
    chatInput.disabled = true;
    chatSendBtn.disabled = true;
    typingIndicator.style.display = 'flex';
    document.getElementById('chat-messages').scrollTop = document.getElementById('chat-messages').scrollHeight;

    try {
        const response = await fetch('/api/chat-futureme', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                userProfile: activeUserProfile,
                chatHistory: activeChatHistory,
                question: question
            })
        });

        const result = await response.json();
        
        // Hide loader bubble
        typingIndicator.style.display = 'none';

        if (!response.ok || !result.success) {
            throw new Error(result.error || "FutureMe Proximity link failed to transmit reply.");
        }

        // Render FutureMe Reply
        appendChatBubble('futureme', result.reply);

        // Store coordinates in state history
        activeChatHistory.push({ role: 'user', message: question });
        activeChatHistory.push({ role: 'futureme', message: result.reply });

    } catch (err) {
        typingIndicator.style.display = 'none';
        appendChatBubble('futureme', "FutureMe Proximity Mode error: connection broken. Please try asking again.");
        triggerToast("⚠️ Proximity link sync disrupted.");
    } finally {
        chatInput.disabled = false;
        chatSendBtn.disabled = false;
        chatInput.focus();
    }
}

/* --- Premium Toast Notification Component --- */
function triggerToast(message) {
    const toast = document.getElementById('toast-notification');
    const toastText = document.getElementById('toast-text');
    
    toastText.innerText = message;
    toast.classList.add('show');

    setTimeout(() => {
        toast.classList.remove('show');
    }, 4000);
}
