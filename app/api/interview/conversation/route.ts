import { NextRequest, NextResponse } from "next/server";
import { analyzeAnswer } from "@/lib/services/gemini";

export async function POST(request: NextRequest) {
    try {
        const { question, answer, questionIndex, totalQuestions } = await request.json();

        if (!question || !answer) {
            return NextResponse.json(
                { error: "Question and answer are required" },
                { status: 400 }
            );
        }

        // Analyze the answer using Gemini
        const analysis = await analyzeAnswer({ question, answer });

        if (!analysis.success) {
            return NextResponse.json(
                { error: analysis.error || "Failed to analyze answer" },
                { status: 500 }
            );
        }

        // Generate AI response
        let aiResponse = "";

        if (questionIndex < totalQuestions - 1) {
            // Not the last question
            aiResponse = `Thank you for your answer. Let's move on to the next question.`;
        } else {
            // Last question
            aiResponse = `Thank you for completing all the questions. Your interview is now complete, and we'll analyze your responses.`;
        }

        return NextResponse.json({
            success: true,
            aiResponse,
            analysis: analysis.feedback,
        });
    } catch (error: any) {
        console.error("Conversation API error:", error);
        return NextResponse.json(
            { error: error.message || "Internal server error" },
            { status: 500 }
        );
    }
}
