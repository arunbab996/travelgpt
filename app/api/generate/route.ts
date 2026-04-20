import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { callGPT4o } from "@/lib/openai";
import { buildGeneratePrompt } from "@/lib/prompts";
import type {
  GenerateRequest,
  GenerateResponse,
  Itinerary,
  TripSummary,
  ItineraryDay,
} from "@/lib/types";

interface GPTItineraryResponse {
  tripSummary: TripSummary;
  days: ItineraryDay[];
}

export async function POST(request: NextRequest) {
  try {
    const body: GenerateRequest = await request.json();
    const { input } = body;

    // Validate required fields
    if (!input?.destination || !input?.startDate || !input?.endDate) {
      return NextResponse.json(
        { error: "Missing required fields: destination, startDate, endDate" },
        { status: 400 }
      );
    }

    // Build prompt and call GPT-4o
    const prompt = buildGeneratePrompt(input);
    const gptResponse = await callGPT4o<GPTItineraryResponse>(prompt);

    // Assemble the full itinerary object
    const itinerary: Itinerary = {
      id: uuidv4(),
      createdAt: new Date().toISOString(),
      input,
      tripSummary: gptResponse.tripSummary,
      days: gptResponse.days,
    };

    const response: GenerateResponse = { itinerary };
    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    console.error("[/api/generate] Error:", error);
    const message =
      error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
