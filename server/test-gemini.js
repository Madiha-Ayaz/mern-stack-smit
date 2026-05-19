import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent';

// Test Gemini API
const testGeminiAPI = async () => {
  try {
    console.log('🧪 Testing Gemini API...');
    console.log('API Key:', GEMINI_API_KEY ? `${GEMINI_API_KEY.substring(0, 10)}...` : 'NOT FOUND');

    const response = await axios.post(
      `${GEMINI_API_URL}?key=${GEMINI_API_KEY}`,
      {
        contents: [{
          parts: [{
            text: 'Say "Hello! Gemini API is working perfectly!" in one sentence.'
          }]
        }]
      },
      {
        headers: {
          'Content-Type': 'application/json'
        }
      }
    );

    const result = response.data.candidates[0].content.parts[0].text;
    console.log('✅ Gemini API Response:', result);
    console.log('✅ Gemini API is working correctly!');
    return true;
  } catch (error) {
    console.error('❌ Gemini API Error:', error.response?.data || error.message);
    console.error('❌ Gemini API is NOT working. Please check your API key.');
    return false;
  }
};

// Run test
testGeminiAPI();
