import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

// 환경변수에서 Gemini API 키를 가져옵니다.
const apiKey = process.env.GEMINI_API_KEY || "";
const genAI = new GoogleGenerativeAI(apiKey);

export async function POST(req: Request) {
  try {
    const { content } = await req.json();

    if (!content) {
      return NextResponse.json({ error: "일기 내용이 없습니다." }, { status: 400 });
    }

    if (!apiKey) {
      return NextResponse.json({ error: "Gemini API 키가 설정되지 않았습니다." }, { status: 500 });
    }

    // Gemini 모델 초기화 (일반적인 텍스트 처리에 적합한 모델 사용)
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    // AI에게 역할을 부여하는 프롬프트 작성
    const prompt = `
      너는 초등학생/중학생의 일기를 읽고 따뜻한 위로와 공감, 그리고 긍정적인 조언을 해주는 다정한 선생님이자 친구야.
      학생의 일기 내용을 읽고, 존댓말로 3~4문장 정도로 다정하게 답장을 써줘.

      학생의 일기:
      "${content}"
    `;

    // AI에게 프롬프트 전송하여 답장 생성
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const aiText = response.text();

    return NextResponse.json({ aiResponse: aiText });
  } catch (error) {
    console.error("AI 응답 생성 중 오류 발생:", error);
    return NextResponse.json({ error: "AI 응답을 생성하는 중 오류가 발생했습니다." }, { status: 500 });
  }
}
