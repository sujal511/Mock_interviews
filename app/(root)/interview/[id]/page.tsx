"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { getInterview, finalizeInterview } from "@/lib/actions/interview.action";
import { createFeedback } from "@/lib/actions/feedback.action";
import { auth } from "@/firebase/client";
import VoiceInterview from "@/components/VoiceInterview";
import ManualInterview from "@/components/ManualInterview";
import { Button } from "@/components/ui/button";
import Image from "next/image";

export default function InterviewSessionPage() {
    const params = useParams();
    const router = useRouter();
    const searchParams = useSearchParams();
    const interviewId = params.id as string;
    const mode = searchParams.get("mode") || "voice"; // Default to voice

    const [interview, setInterview] = useState<Interview | null>(null);
    const [loading, setLoading] = useState(true);
    const [started, setStarted] = useState(false);
    const [processing, setProcessing] = useState(false);

    useEffect(() => {
        loadInterview();
    }, [interviewId]);

    const loadInterview = async () => {
        try {
            const result = await getInterview(interviewId);

            if (result.success && result.interview) {
                setInterview(result.interview);

                // Check if already completed
                if (result.interview.finalized) {
                    toast.info("This interview is already completed");
                    router.push(`/interview/${interviewId}/feedback`);
                    return;
                }
            } else {
                toast.error(result.message || "Interview not found");
                router.push("/");
            }
        } catch (error: any) {
            toast.error("Failed to load interview");
            router.push("/");
        } finally {
            setLoading(false);
        }
    };

    const handleStartInterview = () => {
        setStarted(true);
    };

    const handleInterviewComplete = async (
        answers: Array<{ question: string; answer: string }>
    ) => {
        if (!interview) return;

        setProcessing(true);

        try {
            const user = auth.currentUser;
            const userId = user ? user.uid : interview.userId;

            // Create feedback
            const feedbackResult = await createFeedback({
                interviewId: interview.id,
                userId,
                questionAnswerPairs: answers,
            });

            if (!feedbackResult.success) {
                toast.error(feedbackResult.message || "Failed to generate feedback");
                return;
            }

            // Finalize interview
            await finalizeInterview(interview.id);

            toast.success("Interview completed! Viewing your feedback...");
            router.push(`/interview/${interviewId}/feedback`);
        } catch (error: any) {
            toast.error("Failed to process interview results");
            console.error(error);
        } finally {
            setProcessing(false);
        }
    };

    const handleCancel = () => {
        if (confirm("Are you sure you want to cancel this interview?")) {
            router.push("/");
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="text-center space-y-4">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary-100 mx-auto"></div>
                    <p className="text-light-500">Loading interview...</p>
                </div>
            </div>
        );
    }

    if (!interview) {
        return (
            <div className="text-center space-y-4">
                <h2>Interview not found</h2>
                <Button onClick={() => router.push("/")}>Go Home</Button>
            </div>
        );
    }

    if (!started) {
        return (
            <div className="max-w-3xl mx-auto">
                <div className="card-border">
                    <div className="card p-8 space-y-6">
                        <div className="flex items-center gap-3">
                            <Image src="/logo.svg" alt="Logo" width={38} height={32} />
                            <h1 className="text-3xl font-bold">Interview Ready</h1>
                        </div>

                        <div className="space-y-4">
                            <div className="bg-light-800 p-4 rounded-lg">
                                <h3 className="font-semibold mb-2">Interview Details</h3>
                                <div className="space-y-2 text-sm">
                                    <p>
                                        <span className="text-light-500">Role:</span>{" "}
                                        <span className="font-medium">{interview.role}</span>
                                    </p>
                                    <p>
                                        <span className="text-light-500">Level:</span>{" "}
                                        <span className="font-medium">{interview.level}</span>
                                    </p>
                                    <p>
                                        <span className="text-light-500">Type:</span>{" "}
                                        <span className="font-medium">{interview.type}</span>
                                    </p>
                                    <p>
                                        <span className="text-light-500">Tech Stack:</span>{" "}
                                        <span className="font-medium">
                                            {interview.techstack.join(", ")}
                                        </span>
                                    </p>
                                    <p>
                                        <span className="text-light-500">Questions:</span>{" "}
                                        <span className="font-medium">{interview.questions.length}</span>
                                    </p>
                                </div>
                            </div>

                            <div className="bg-light-800 p-4 rounded-lg">
                                <h3 className="font-semibold mb-2">Instructions</h3>
                                <ul className="space-y-2 text-sm text-light-400">
                                    <li>• Allow microphone access when prompted</li>
                                    <li>• Answer each question using your voice</li>
                                    <li>• Click "Start Recording" to begin answering</li>
                                    <li>• Click "Stop & Save Answer" when done</li>
                                    <li>• You can skip questions if needed</li>
                                    <li>• AI will analyze your answers after completion</li>
                                </ul>
                            </div>

                            <div className="bg-yellow-500/10 border border-yellow-500/20 p-4 rounded-lg">
                                <p className="text-sm text-yellow-500">
                                    ⚠️ Make sure you're in a quiet environment with a working microphone
                                </p>
                            </div>
                        </div>

                        <div className="flex gap-4">
                            <Button
                                onClick={() => router.push("/")}
                                variant="outline"
                                className="flex-1"
                            >
                                Cancel
                            </Button>
                            <Button onClick={handleStartInterview} className="btn flex-1">
                                Start Interview
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto">
            {mode === "voice" ? (
                <VoiceInterview
                    questions={interview.questions}
                    onComplete={handleInterviewComplete}
                    onCancel={handleCancel}
                />
            ) : (
                <ManualInterview
                    questions={interview.questions}
                    onComplete={handleInterviewComplete}
                    onCancel={handleCancel}
                />
            )}
        </div>
    );
}
