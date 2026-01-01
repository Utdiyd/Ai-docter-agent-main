import OpenAI from "openai"

// Determine which AI provider to use (priority: Gemini > Hugging Face > OpenRouter)
const getAIProvider = () => {
  if (process.env.GOOGLE_GEMINI_API_KEY) {
    return 'gemini';
  } else if (process.env.HUGGING_FACE_API_KEY) {
    return 'huggingface';
  } else if (process.env.OPEN_ROUTER_API_KEY) {
    return 'openrouter';
  }
  return 'gemini'; // Default to Gemini (free)
};

// OpenAI client for OpenRouter (fallback)
export const openai = new OpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPEN_ROUTER_API_KEY || "",
  dangerouslyAllowBrowser: false,
  defaultHeaders: {
    "HTTP-Referer": process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
    "X-Title": "AI Doctor Voice Agent"
  },
  defaultQuery: {
    timeout: "20000" 
  }
})

// Google Gemini API call
export const callGeminiAPI = async (messages: any[], systemPrompt: string) => {
  const apiKey = process.env.GOOGLE_GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("Google Gemini API key not configured");
  }

  // Convert messages to Gemini format
  const geminiMessages = messages.map(msg => ({
    role: msg.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: msg.content }]
  }));

  // Add system instruction
  const requestBody = {
    contents: geminiMessages,
    systemInstruction: {
      parts: [{ text: systemPrompt }]
    },
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 500,
    }
  };

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Gemini API error: ${response.status} - ${error}`);
  }

  const data = await response.json();
  return data.candidates[0]?.content?.parts[0]?.text || "I'm sorry, I couldn't generate a response.";
};

// Hugging Face API call
export const callHuggingFaceAPI = async (messages: any[], systemPrompt: string) => {
  const apiKey = process.env.HUGGING_FACE_API_KEY;
  if (!apiKey) {
    throw new Error("Hugging Face API key not configured");
  }

  // Use a medical chatbot model
  const model = "microsoft/DialoGPT-medium"; // Free model, can be changed to better ones
  
  // Format messages for the model
  const conversationText = messages
    .map(msg => `${msg.role === 'user' ? 'User' : 'Assistant'}: ${msg.content}`)
    .join('\n');

  const fullPrompt = `${systemPrompt}\n\n${conversationText}\nAssistant:`;

  const response = await fetch(
    `https://api-inference.huggingface.co/models/${model}`,
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        inputs: fullPrompt,
        parameters: {
          max_new_tokens: 500,
          temperature: 0.7,
        }
      }),
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Hugging Face API error: ${response.status} - ${error}`);
  }

  const data = await response.json();
  
  // Handle different response formats
  if (Array.isArray(data) && data[0]?.generated_text) {
    return data[0].generated_text.replace(fullPrompt, '').trim();
  } else if (data.generated_text) {
    return data.generated_text.replace(fullPrompt, '').trim();
  }
  
  return "I'm sorry, I couldn't generate a response.";
};

// Main function to get AI response (supports multiple providers)
export const getAIResponse = async (messages: any[], systemPrompt: string) => {
  const provider = getAIProvider();

  try {
    switch (provider) {
      case 'gemini':
        return await callGeminiAPI(messages, systemPrompt);
      
      case 'huggingface':
        return await callHuggingFaceAPI(messages, systemPrompt);
      
      case 'openrouter':
        const response = await openai.chat.completions.create({
          model: "gpt-4o",
          messages: [
            { role: "system", content: systemPrompt },
            ...messages.map(msg => ({
              role: msg.role,
              content: msg.content
            }))
          ],
          temperature: 0.7,
          max_tokens: 500
        });
        return response.choices[0]?.message?.content || "I'm sorry, I couldn't generate a response.";
      
      default:
        throw new Error("No AI provider configured");
    }
  } catch (error) {
    console.error(`Error with ${provider} API:`, error);
    throw error;
  }
};

export const generateFallbackResponse = (userMessage: string): string => {
  const fallbackResponses = [
    "I'm sorry, I'm having trouble connecting to my knowledge base right now. Could you please repeat your question?",
    "I apologize, but I'm experiencing some technical difficulties. Could we try again in a moment?",
    "I seem to be having trouble processing your request. Could you rephrase your question?",
    "I apologize for the inconvenience, but I'm currently unable to access my medical knowledge database. Please try again shortly."
  ];

  return fallbackResponses[Math.floor(Math.random() * fallbackResponses.length)];
}