'use server';

import { db } from "@/firebase/admin";
import { generateInterviewQuestions } from "@/lib/services/gemini";

export async function createInterview(params: {
    userId: string;
    role: string;
    level: string;
    type: string;
    techStack: string[];
    amount: number;
}) {
    const { userId, role, level, type, techStack, amount } = params;

    try {
        if (!db) {
            return { success: false, message: "Database not initialized" };
        }

        // Generate questions using Gemini
        const result = await generateInterviewQuestions({
            role,
            level,
            techStack,
            amount,
        });

        if (!result.success || !result.questions) {
            return {
                success: false,
                message: result.error || "Failed to generate questions",
            };
        }

        // Create interview document
        const interviewRef = db.collection("interviews").doc();
        const interviewData = {
            id: interviewRef.id,
            userId,
            role,
            level,
            type,
            techstack: techStack,
            questions: result.questions,
            finalized: false,
            createdAt: new Date().toISOString(),
        };

        await interviewRef.set(interviewData);

        return {
            success: true,
            message: "Interview created successfully",
            interviewId: interviewRef.id,
            interview: interviewData,
        };
    } catch (error: any) {
        console.error("Error creating interview:", error);
        return {
            success: false,
            message: error.message || "Failed to create interview",
        };
    }
}

export async function getInterview(interviewId: string) {
    try {
        if (!db) {
            return { success: false, message: "Database not initialized" };
        }
        const interviewDoc = await db.collection("interviews").doc(interviewId).get();

        if (!interviewDoc.exists) {
            return {
                success: false,
                message: "Interview not found",
            };
        }

        return {
            success: true,
            interview: interviewDoc.data() as Interview,
        };
    } catch (error: any) {
        console.error("Error fetching interview:", error);
        return {
            success: false,
            message: error.message || "Failed to fetch interview",
        };
    }
}

export async function getUserInterviews(userId: string, limit: number = 10) {
    try {
        if (!db) {
            return { success: false, message: "Database not initialized", interviews: [] };
        }
        const interviewsSnapshot = await db
            .collection("interviews")
            .where("userId", "==", userId)
            .orderBy("createdAt", "desc")
            .limit(limit)
            .get();

        const interviews = interviewsSnapshot.docs.map((doc) => doc.data() as Interview);

        return {
            success: true,
            interviews,
        };
    } catch (error: any) {
        console.error("Error fetching user interviews:", error);
        return {
            success: false,
            message: error.message || "Failed to fetch interviews",
            interviews: [],
        };
    }
}

export async function finalizeInterview(interviewId: string) {
    try {
        if (!db) {
            return { success: false, message: "Database not initialized" };
        }
        await db.collection("interviews").doc(interviewId).update({
            finalized: true,
        });

        return {
            success: true,
            message: "Interview finalized",
        };
    } catch (error: any) {
        console.error("Error finalizing interview:", error);
        return {
            success: false,
            message: error.message || "Failed to finalize interview",
        };
    }
}
