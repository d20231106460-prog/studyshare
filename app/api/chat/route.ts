import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { reply: "Ralat: GEMINI_API_KEY tiada dalam .env.local." },
        { status: 500 },
      );
    }

    const { message } = await req.json();
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-3.5-flash-lite" });

    const prompt = `Anda ialah StudyShare AI Assistant, pembantu pembelajaran untuk pelajar. Jawab dengan ringkas, mesra, dan membantu: ${message}`;
    const result = await model.generateContent(prompt);
    const response = await result.response;

    return NextResponse.json({ reply: response.text() });
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    return NextResponse.json(
      { reply: `Ralat AI: ${error?.message || "Gagal memproses permintaan."}` },
      { status: 500 },
    );
  }
}
