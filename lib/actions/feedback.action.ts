'use server';

import { db } from "@/firebase/admin";
import { analyzeAnswer } from "@/lib/services/gemini";

export async function createFeedback(params: {
    interviewId: string;
    userId: string;
    questionAnswerPairs: Array<{ question: string; answer: string }>;
}) {
    const { interviewId, userId, questionAnswerPairs } = params;

    try {
        if (!db) {
            return { success: false, message: "Database not initialized" };
        }

        // Analyze all answers
        const analyses = await Promise.all(
            questionAnswerPairs.map(async ({ question, answer }) => {
                const result = await analyzeAnswer({ question, answer });
                return result.success ? result.feedback : null;
            })
        );

        // Filter out failed analyses
        const validAnalyses = analyses.filter((a) => a !== null);

        if (validAnalyses.length === 0) {
            return {
                success: false,
                message: "Failed to analyze answers",
            };
        }

        // Calculate overall feedback
        const totalScore =
            validAnalyses.reduce((sum, a) => sum + (a?.totalScore || 0), 0) /
            validAnalyses.length;

        // Aggregate category scores
        const categoryScores = [
            "Clarity",
            "Relevance",
            "Confidence",
            "Grammar",
            "Technical Correctness",
        ].map((category) => {
            const scores = validAnalyses
                .map((a) => a?.categoryScores?.find((c: any) => c.name === category))
                .filter(Boolean);

            const avgScore =
                scores.reduce((sum, s: any) => sum + (s?.score || 0), 0) / scores.length;

            return {
                name: category,
                score: Math.round(avgScore * 10) / 10,
                comment: scores[0]?.comment || "",
            };
        });

        // Aggregate strengths and improvements
        const allStrengths = validAnalyses.flatMap((a) => a?.strengths || []);
        const allImprovements = validAnalyses.flatMap(
            (a) => a?.areasForImprovement || []
        );

        const strengths = [...new Set(allStrengths)].slice(0, 5);
        const areasForImprovement = [...new Set(allImprovements)].slice(0, 5);

        // Create final assessment
        const finalAssessment =
            validAnalyses[0]?.finalAssessment ||
            "Overall performance shows potential for growth.";

        // Create feedback document
        const feedbackRef = db.collection("feedback").doc();
        const feedbackData = {
            id: feedbackRef.id,
            interviewId,
            userId,
            totalScore: Math.round(totalScore * 10) / 10,
            categoryScores,
            strengths,
            areasForImprovement,
            finalAssessment,
            detailedAnalyses: validAnalyses,
            createdAt: new Date().toISOString(),
        };

        await feedbackRef.set(feedbackData);

        return {
            success: true,
            message: "Feedback created successfully",
            feedbackId: feedbackRef.id,
            feedback: feedbackData,
        };
    } catch (error: any) {
        console.error("Error creating feedback:", error);
        return {
            success: false,
            message: error.message || "Failed to create feedback",
        };
    }
}

export async function getFeedback(feedbackId: string) {
    try {
        if (!db) {
            return { success: false, message: "Database not initialized" };
        }
        const feedbackDoc = await db.collection("feedback").doc(feedbackId).get();

        if (!feedbackDoc.exists) {
            return {
                success: false,
                message: "Feedback not found",
            };
        }

        return {
            success: true,
            feedback: feedbackDoc.data() as Feedback,
        };
    } catch (error: any) {
        console.error("Error fetching feedback:", error);
        return {
            success: false,
            message: error.message || "Failed to fetch feedback",
        };
    }
}

export async function getFeedbackByInterviewId(interviewId: string) {
    try {
        if (!db) {
            return { success: false, message: "Database not initialized" };
        }
        const feedbackSnapshot = await db
            .collection("feedback")
            .where("interviewId", "==", interviewId)
            .limit(1)
            .get();

        if (feedbackSnapshot.empty) {
            return {
                success: false,
                message: "No feedback found for this interview",
            };
        }

        const feedback = feedbackSnapshot.docs[0].data() as Feedback;

        return {
            success: true,
            feedback,
        };
    } catch (error: any) {
        console.error("Error fetching feedback:", error);
        return {
            success: false,
            message: error.message || "Failed to fetch feedback",
        };
    }
}
