import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function POST(req: NextRequest) {
  try {
    const { details } = await req.json();

    const prompt = `You are an expert visa consultant who writes professional, persuasive visa cover letters that get approved. Write a formal cover letter for a visa application using the details below.

APPLICANT DETAILS:
- Name: ${details.fullName}
- Nationality: ${details.nationality}
- Occupation: ${details.occupation}
- Employer/Company: ${details.employer || "not specified"}
- Date of Birth: ${details.dateOfBirth || "not specified"}
- Passport Number: ${details.passportNumber || "not specified"}

VISA DETAILS:
- Visa type: ${details.visaType}
- Destination country: ${details.destinationCountry}
- Purpose: ${details.purpose}
- Travel dates: ${details.travelFrom} to ${details.travelTo}
- Duration: ${details.duration} days
- Accommodation: ${details.accommodation || "to be arranged"}

FINANCIAL & TIES:
- Monthly income / savings: ${details.financialInfo || "not specified"}
- Ties to home country: ${details.tiesHome || "not specified"}
- Sponsor / host (if any): ${details.sponsor || "none"}

ADDITIONAL CONTEXT:
${details.additionalNotes || "none"}

INSTRUCTIONS:
- Write a complete, formal cover letter addressed to "The Visa Officer" at the relevant embassy
- Use today's date: ${new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
- Structure: 1) Opening with applicant introduction and visa purpose 2) Purpose of visit details 3) Financial capability and accommodation 4) Strong ties to home country (job, family, property) 5) Clear statement of intent to return 6) Closing with gratitude
- Be specific and confident. Avoid vague language.
- Keep it to 4-5 paragraphs, under 450 words
- End with a formal sign-off followed by the applicant's full name
- Do NOT include placeholder text in brackets — only include sections where real information is provided
- Return ONLY the letter text, nothing else`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 1200,
      temperature: 0.4,
    });

    const letter = response.choices[0].message.content?.trim() ?? "";
    return NextResponse.json({ letter });
  } catch (err) {
    console.error("Cover letter error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to generate letter" },
      { status: 500 }
    );
  }
}
