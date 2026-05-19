import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';

console.log('🧪 Testing OpenRouter API...');
console.log('API Key:', OPENROUTER_API_KEY ? `${OPENROUTER_API_KEY.substring(0, 20)}...` : 'NOT FOUND');
console.log('');

const testAPI = async () => {
  try {
    const response = await axios.post(
      OPENROUTER_API_URL,
      {
        model: 'openai/gpt-3.5-turbo',
        messages: [
          {
            role: 'user',
            content: 'Say "Hello! OpenRouter is working!" in one sentence.'
          }
        ]
      },
      {
        headers: {
          'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'http://localhost:5000',
          'X-Title': 'StudyBuddy AI Test'
        }
      }
    );

    console.log('✅ SUCCESS! OpenRouter API is working!');
    console.log('');
    console.log('📝 AI Response:', response.data.choices[0].message.content);
    console.log('');
    console.log('✅ Summary generation KAAM KAREGA!');
    console.log('✅ Quiz generation KAAM KAREGA!');
    console.log('✅ AI features sab READY hain!');

  } catch (error) {
    console.log('❌ FAILED! OpenRouter API is NOT working!');
    console.log('');
    console.log('Error:', error.response?.data || error.message);
    console.log('');
    console.log('❌ Please check your API key at: https://openrouter.ai/keys');
  }
};

testAPI();
