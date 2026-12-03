
let lastGeneratedItinerary = null;
function simulateTypingDelay(ms) {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve();
        }, ms);
    });
}

document.addEventListener('DOMContentLoaded', () => {
    const chatHistory = document.getElementById('chat-history');
    const chatInput = document.getElementById('chat-input');
    const sendBtn = document.getElementById('send-btn');

    if (!sendBtn || !chatInput) return;

    sendBtn.addEventListener('click', handleSendMessage);
    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSendMessage();
    });

    async function handleSendMessage() {
        const messageText = chatInput.value.trim();
        if (!messageText) return;

        appendChatBubble(messageText, 'user');
        chatInput.value = '';
        chatHistory.scrollTop = chatHistory.scrollHeight;

        const parsed = parseUserMessage(messageText);

        const typingIndicator = appendTypingIndicator();
        chatHistory.scrollTop = chatHistory.scrollHeight;

        try {
            await simulateTypingDelay(1500);
            const responseText = await fetchGeminiItinerary(parsed.destination, parsed.days, parsed.budget);
            removeTypingIndicator(typingIndicator);
            const htmlContent = formatItineraryHTML(responseText);
        
            lastGeneratedItinerary = {
                destination: parsed.destination,
                days: parsed.days,
                budget: parsed.budget,
                itineraryText: responseText
            };

            const extraHTML = `<div class="itinerary-content">${htmlContent}</div>
                <button class="btn btn-secondary btn-sm" onclick="saveCurrentItinerary()" style="margin-top: 1rem;">
                    💾 Save Itinerary
                </button>`;
            appendChatBubble(extraHTML, 'bot', true);
            chatHistory.scrollTop = chatHistory.scrollHeight;

        } catch (error) {
            console.error("Chat response error:", error);
            removeTypingIndicator(typingIndicator);
            appendChatBubble("Sorry, I encountered an issue while drafting your itinerary. Please try again.", 'bot');
        }
    }

    function appendChatBubble(content, sender, isHTML = false) {
        const bubble = document.createElement('div');
        bubble.className = `chat-bubble ${sender}`;
        if (isHTML) {
            bubble.innerHTML = content;
        } else {
            bubble.textContent = content;
        }
        chatHistory.appendChild(bubble);
    }

    function appendTypingIndicator() {
        const indicator = document.createElement('div');
        indicator.className = 'chat-bubble bot';
        indicator.innerHTML = `
            <div class="typing-indicator">
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
            </div>
        `;
        chatHistory.appendChild(indicator);
        return indicator;
    }

    function removeTypingIndicator(indicator) {
        if (indicator && indicator.parentNode) {
            indicator.parentNode.removeChild(indicator);
        }
    }

    function parseUserMessage(msg) {
        const daysMatch = msg.match(/(\d+)\s*(?:day|night)/i);
        const budgetMatch = msg.match(/\$\s*(\d+)|(\d+)\s*(?:dollars|\$|usd)/i);
        
        let destination = "Unknown Destination";
        const destMatch = msg.match(/to\s+([a-zA-Z\s,]+?)(?:\s+for|\s+with|\s+on|\s+at|\.|$)/i);
        if (destMatch) {
            destination = destMatch[1].trim();
        } else {
            const words = msg.split(/[\s,]+/);
            for (let i = 0; i < words.length; i++) {
                if (words[i].length > 3 && isNaN(words[i]) && !['want', 'trip', 'days', 'budget', 'with', 'have'].includes(words[i].toLowerCase())) {
                    destination = words[i];
                    break;
                }
            }
        }

        const days = daysMatch ? parseInt(daysMatch[1]) : 5;
        const budget = budgetMatch ? parseInt(budgetMatch[1] || budgetMatch[2]) : 1200;

        return { destination, days, budget };
    }

    function formatItineraryHTML(text) {
        let html = text.replace(/###\s+(.*)/g, '<h3>$1</h3>');
        const lines = html.split('\n');
        
        let formatted = [];
        let inList = false;

        for (let i = 0; i < lines.length; i++) {
            const line = lines[i].trim();
            if (line.startsWith('*') || line.startsWith('-')) {
                if (!inList) {
                    formatted.push('<ul>');
                    inList = true;
                }
                formatted.push(`<li>${line.substring(1).trim()}</li>`);
            } else {
                if (inList) {
                    formatted.push('</ul>');
                    inList = false;
                }
                if (line !== '') {
                    formatted.push(line.startsWith('<h3') ? line : `<p>${line}</p>`);
                }
            }
        }
        if (inList) {
            formatted.push('</ul>');
        }
        return formatted.join('');
    }
});

window.saveCurrentItinerary = function() {
    if (!lastGeneratedItinerary) return;
    const user = auth.getCurrentUser();
    if (!user) return;

    const email = user.email;
    const key = `voyageai_trips_${email}`;
    const trips = JSON.parse(localStorage.getItem(key) || '[]');

    // Duplicate check
    const isDuplicate = trips.some(t => t.destination.toLowerCase() === lastGeneratedItinerary.destination.toLowerCase() && t.days === lastGeneratedItinerary.days);
    if (isDuplicate) {
        alert("This trip is already saved in your dashboard!");
        return;
    }

    trips.push({
        id: Date.now(),
        destination: lastGeneratedItinerary.destination,
        days: lastGeneratedItinerary.days,
        budget: lastGeneratedItinerary.budget,
        itinerary: lastGeneratedItinerary.itineraryText,
        savedAt: new Date().toLocaleDateString()
    });

    localStorage.setItem(key, JSON.stringify(trips));
    alert(`Itinerary to ${lastGeneratedItinerary.destination} saved successfully!`);
};
