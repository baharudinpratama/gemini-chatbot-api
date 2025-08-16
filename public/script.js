/**
 * Gemini Chatbot Frontend Script
 *
 * This script handles the client-side logic for interacting with the chatbot backend.
 * - Listens for form submissions.
 * - Appends user and bot messages to the chat interface.
 * - Sends user messages to the backend API.
 * - Displays AI responses or handles errors.
 */

// Get DOM elements
const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');

// The backend API endpoint
const API_URL = '/api/chat';

/**
 * Appends a new message to the chat box and scrolls to the bottom.
 * @param {string} sender - The sender of the message ('user' or 'bot').
 * @param {string} text - The message content.
 * @returns {HTMLElement} The newly created message element.
 */
function appendMessage(sender, text) {
  const messageElement = document.createElement('div');
  messageElement.classList.add('message', sender);
  messageElement.textContent = text;
  chatBox.appendChild(messageElement);

  // Scroll to the latest message
  chatBox.scrollTop = chatBox.scrollHeight;

  return messageElement;
}

/**
 * Handles the form submission event.
 * @param {Event} e - The submit event.
 */
async function handleFormSubmit(e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) {
    return;
  }

  // 1. Display user's message and clear input
  appendMessage('user', userMessage);
  input.value = '';

  // 2. Show a temporary "Thinking..." message from the bot
  const thinkingMessageElement = appendMessage('bot', 'Thinking...');

  try {
    // 3. Send the message to the backend API
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        // The backend expects an array of messages for context,
        // but for this simple case, we send only the current one.
        messages: [{ role: 'user', content: userMessage }],
      }),
    });

    if (!response.ok) {
      let errorMessage = `Failed to get response from server.`;
      try {
        const errorData = await response.json();
        if (errorData && errorData.error) {
          errorMessage = errorData.error;
        }
      } catch (jsonError) {
        // The error response was not JSON. The default message is fine.
        console.warn('Could not parse error response as JSON.', jsonError);
      }
      throw new Error(errorMessage);
    }

    const data = await response.json();

    // 4. Replace "Thinking..." with the actual AI response
    if (data && data.result) {
      thinkingMessageElement.textContent = data.result;
    } else {
      thinkingMessageElement.textContent = 'Sorry, no response received.';
    }
  } catch (error) {
    console.error('Chat API Error:', error);
    // 5. Display the error message in the chat
    thinkingMessageElement.textContent = error.message || 'An unexpected error occurred.';
  }
}

// Attach event listener to the form
form.addEventListener('submit', handleFormSubmit);
