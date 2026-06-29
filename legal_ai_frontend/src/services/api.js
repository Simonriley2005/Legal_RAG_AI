import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

export const askQuestion = async (question) => {
  try {
    console.log(`🔗 Calling backend: ${API_BASE_URL}/ask`);
    
    const response = await axios.post(`${API_BASE_URL}/ask`, {
      question: question
    }, {
      timeout: 30000, // 30 second timeout for LLM responses
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    console.log('✅ Backend response received:', response.data);
    
    if (response.data && response.data.answer) {
      return response.data;
    } else {
      throw new Error('Invalid response format from backend');
    }
  } catch (error) {
    console.error('❌ Backend API Error:', error);
    
    // If it's a network error, throw it so the user knows
    if (error.code === 'ECONNREFUSED' || error.message.includes('Network Error')) {
      throw new Error('Backend server is not running. Please start the backend on http://localhost:8000');
    }
    
    // If it's a timeout, throw it
    if (error.code === 'ECONNABORTED') {
      throw new Error('Request timed out. The backend may be processing your request.');
    }
    
    // For other errors, re-throw them
    throw error;
  }
};

// Add a streaming fetch function
export async function askQuestionStream(question, onToken, onDone, onError) {
  try {
    console.log(`🔗 Calling streaming backend: ${API_BASE_URL}/ask/stream`);
    
    const response = await fetch(`${API_BASE_URL}/ask/stream`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      
      const text = decoder.decode(value);
      const lines = text.split('\n').filter(line => line.startsWith('data: '));
      
      for (const line of lines) {
        const data = line.replace('data: ', '');
        if (data === '[DONE]') { 
          onDone(); 
          return; 
        }
        
        try {
          const parsed = JSON.parse(data);
          if (parsed.content) {
            onToken(parsed.content);
          } else if (parsed.sources) {
            // Handle sources data
            window.streamingSources = parsed.sources;
          } else if (parsed.error) {
            onError(new Error(parsed.error));
            return;
          }
        } catch (e) {
          // If it's not JSON, treat as plain text
          if (data.trim()) {
            onToken(data);
          }
        }
      }
    }
  } catch (err) {
    console.error('❌ Streaming API Error:', err);
    onError(err);
  }
}

export const streamResponse = async (question, onChunk) => {
  // For future streaming implementation
  return askQuestion(question);
};
