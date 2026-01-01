import { NextRequest, NextResponse } from "next/server";
import { getAIResponse, generateFallbackResponse } from "@/shared/OpenAiModel";

export async function POST(request: NextRequest) {
  try {
    const { messages, doctorPrompt } = await request.json();

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json({ error: "Messages are required and must be an array" }, { status: 400 });
    }
    
    const systemPrompt = doctorPrompt || "You are a helpful AI medical assistant. Provide concise, accurate medical information. Remember that you are not a replacement for professional medical advice, diagnosis, or treatment.";
 
    // Format messages (remove system message as it's handled separately)
    const apiMessages = messages
      .filter(msg => msg.role !== 'system')
      .map(msg => ({
        role: msg.role,
        content: msg.content
      }));

    try {
      // Use the new getAIResponse function which supports multiple providers
      const assistantResponse = await getAIResponse(apiMessages, systemPrompt);

      return NextResponse.json({
        content: assistantResponse
      });
    } catch (aiError) {
      console.error("Error calling AI API:", aiError);
        
      const fallbackResponse = generateFallbackResponse("I'm having trouble understanding your request.");
      return NextResponse.json({
        content: fallbackResponse
      });
    }
  } catch (error) {
    console.error("Error in chat API:", error);
    return NextResponse.json({ error: "Failed to process chat request" }, { status: 500 });
  }
} 