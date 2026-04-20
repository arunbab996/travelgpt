import { NextRequest, NextResponse } from "next/server";
import { callGPT4o } from "@/lib/openai";
import { buildAdjustPrompt } from "@/lib/prompts";
import type { AdjustRequest, AdjustResponse, ItineraryDay } from "@/lib/types";

export async function POST(request: NextRequest) {
  try {
    const body: AdjustRequest = await request.json();
    const { itinerary, dayIndex, adjustmentType, customNote } = body;

    // Validate
    if (!itinerary || dayIndex === undefined || !adjustmentType) {
      return NextResponse.json(
        { error: "Missing required fields: itinerary, dayIndex, adjustmentType" },
        { status: 400 }
      );
    }

    const dayToAdjust = itinerary.days[dayIndex];
    if (!dayToAdjust) {
      return NextResponse.json(
        { error: `Day at index ${dayIndex} not found in itinerary` },
        { status: 400 }
      );
    }

    // Build prompt and call GPT-4o
    const prompt = buildAdjustPrompt(dayToAdjust, adjustmentType, customNote);
    const updatedDay = await callGPT4o<ItineraryDay>(prompt);

    // Preserve day number and date from original
    updatedDay.day = dayToAdjust.day;
    updatedDay.date = dayToAdjust.date;

    const response: AdjustResponse = { updatedDay };
    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    console.error("[/api/adjust] Error:", error);
    const message =
      error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
