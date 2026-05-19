import axios from 'axios';

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';

// Helper function to call OpenRouter API
const callOpenRouter = async (prompt) => {
  try {
    const response = await axios.post(
      OPENROUTER_API_URL,
      {
        model: 'openai/gpt-3.5-turbo', // Using GPT-3.5 (fast and reliable)
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ]
      },
      {
        headers: {
          'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'http://localhost:5000',
          'X-Title': 'StudyBuddy AI'
        }
      }
    );

    return response.data.choices[0].message.content;
  } catch (error) {
    console.error('OpenRouter API Error:', error.response?.data || error.message);
    throw new Error('Failed to generate AI response');
  }
};

// Generate AI summary
export const generateSummary = async (text, summaryType = 'detailed') => {
  let prompt = '';

  switch (summaryType) {
    case 'short':
      prompt = `Provide a concise summary (2-3 sentences) of the following educational content:\n\n${text}`;
      break;
    case 'detailed':
      prompt = `Provide a comprehensive and detailed summary of the following educational content. Include all key concepts, main ideas, and important details:\n\n${text}`;
      break;
    case 'bullet_points':
      prompt = `Summarize the following educational content as clear bullet points. Each bullet should capture a key concept or important detail:\n\n${text}`;
      break;
    case 'key_topics':
      prompt = `Extract and explain the main topics and key concepts from the following educational content:\n\n${text}`;
      break;
    default:
      prompt = `Summarize the following educational content:\n\n${text}`;
  }

  return await callOpenRouter(prompt);
};

// Extract keywords
export const extractKeywords = async (text) => {
  try {
    const prompt = `Extract 5-10 important keywords or key phrases from the following educational content. Return only the keywords separated by commas:\n\n${text}`;
    const keywordsText = await callOpenRouter(prompt);
    const keywords = keywordsText.split(',').map(k => k.trim()).filter(k => k);
    return keywords;
  } catch (error) {
    console.error('Keywords extraction error:', error);
    return [];
  }
};

// Generate quiz questions
export const generateQuiz = async (text, difficulty = 'medium', numberOfQuestions = 10) => {
  const prompt = `Based on the following educational content, generate ${numberOfQuestions} quiz questions with difficulty level: ${difficulty}.

For each question, provide:
1. The question text
2. Question type (mcq, true_false, or short_answer)
3. For MCQ: 4 options (A, B, C, D)
4. The correct answer
5. A brief explanation

Format the response as a JSON array with this structure:
[
  {
    "question": "Question text here?",
    "type": "mcq",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctAnswer": "Option A",
    "explanation": "Explanation here",
    "points": 1
  }
]

Educational content:
${text}

Return ONLY the JSON array, no additional text.`;

  const quizText = await callOpenRouter(prompt);

  // Extract JSON from response
  const jsonMatch = quizText.match(/\[[\s\S]*\]/);
  if (!jsonMatch) {
    throw new Error('Invalid quiz format from AI');
  }

  const questions = JSON.parse(jsonMatch[0]);
  return questions;
};

// Generate motivational message
export const generateMotivationalMessage = async (userName, studyStreak) => {
  try {
    const prompt = `Generate a short, encouraging motivational message for a student named ${userName} who has a study streak of ${studyStreak} days. Keep it under 20 words and make it inspiring.`;
    const message = await callOpenRouter(prompt);
    return message;
  } catch (error) {
    console.error('Motivation generation error:', error);
    return `Keep going, ${userName}! You're doing great! 🚀`;
  }
};

// AI Chatbot response
export const getChatbotResponse = async (userMessage, context = '') => {
  const prompt = `You are StudyBuddy AI, a helpful and friendly AI learning assistant. Help students with their study questions, provide explanations, and offer study tips.

${context ? `Context: ${context}\n\n` : ''}User: ${userMessage}

Provide a helpful, clear, and encouraging response:`;

  return await callOpenRouter(prompt);
};
