'use server';

import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function generateInterviewQuestions(params: {
  role: string;
  level: string;
  techStack: string[];
  amount: number;
}) {
  const { role, level, techStack, amount } = params;

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `Generate ${amount} interview questions for a ${level} ${role} position.
    
Tech Stack: ${techStack.join(", ")}

Requirements:
- Questions should be appropriate for ${level} level
- Mix of technical and behavioral questions
- Focus on ${techStack.join(", ")} technologies
- Return ONLY a JSON array of strings (questions)
- No additional text or formatting

Example format:
["Question 1?", "Question 2?", "Question 3?"]`;

    const result = await model.generateContent(prompt);
    const response = result.response.text();

    // Clean the response to extract JSON
    const jsonMatch = response.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      const questions = JSON.parse(jsonMatch[0]);
      return { success: true, questions };
    }

    throw new Error("Failed to parse questions");
  } catch (error: any) {
    console.error("Error generating questions:", error);
    return {
      success: false,
      error: error.message || "Failed to generate questions",
    };
  }
}

export async function analyzeAnswer(params: {
  question: string;
  answer: string;
}) {
  const { question, answer } = params;

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `You are an expert interview evaluator.
Analyze the following interview answer and provide structured feedback.

Evaluate:
1. Clarity (0-10)
2. Relevance (0-10)
3. Confidence (text-based analysis) (0-10)
4. Grammar (0-10)
5. Technical correctness (0-10)

Interview Question: ${question}

Candidate Answer: ${answer}

Provide your response in the following JSON format ONLY (no additional text):
{
  "totalScore": <number 0-10>,
  "categoryScores": [
    {
      "name": "Clarity",
      "score": <number 0-10>,
      "comment": "<brief comment>"
    },
    {
      "name": "Relevance",
      "score": <number 0-10>,
      "comment": "<brief comment>"
    },
    {
      "name": "Confidence",
      "score": <number 0-10>,
      "comment": "<brief comment>"
    },
    {
      "name": "Grammar",
      "score": <number 0-10>,
      "comment": "<brief comment>"
    },
    {
      "name": "Technical Correctness",
      "score": <number 0-10>,
      "comment": "<brief comment>"
    }
  ],
  "strengths": ["<strength 1>", "<strength 2>", "<strength 3>"],
  "areasForImprovement": ["<area 1>", "<area 2>", "<area 3>"],
  "improvedAnswer": "<rewritten improved version of the answer>",
  "tips": ["<tip 1>", "<tip 2>", "<tip 3>"],
  "finalAssessment": "<overall assessment in 2-3 sentences>"
}`;

    const result = await model.generateContent(prompt);
    const response = result.response.text();

    // Clean and parse JSON
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const feedback = JSON.parse(jsonMatch[0]);
      return { success: true, feedback };
    }

    throw new Error("Failed to parse feedback");
  } catch (error: any) {
    console.error("Error analyzing answer:", error);
    return {
      success: false,
      error: error.message || "Failed to analyze answer",
    };
  }
}
