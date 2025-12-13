"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { getFeedbackByInterviewId } from "@/lib/actions/feedback.action";
import { getInterview } from "@/lib/actions/interview.action";
import { auth } from "@/firebase/client";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";

export default function FeedbackPage() {
    const params = useParams();
    const router = useRouter();
    const interviewId = params.id as string;

    const [feedback, setFeedback] = useState<Feedback | null>(null);
    const [interview, setInterview] = useState<Interview | null>(null);
    const [loading, setLoading] = useState(true);
    const [isGuest, setIsGuest] = useState(false);

    useEffect(() => {
        loadFeedback();
    }, [interviewId]);

    const loadFeedback = async () => {
        try {
            const [feedbackResult, interviewResult] = await Promise.all([
                getFeedbackByInterviewId(interviewId),
                getInterview(interviewId),
            ]);

            if (feedbackResult.success && feedbackResult.feedback) {
                setFeedback(feedbackResult.feedback);
            } else {
                toast.error("Feedback not found");
                router.push("/");
                return;
            }

            if (interviewResult.success && interviewResult.interview) {
                setInterview(interviewResult.interview);

                // Check if this is a guest user
                const user = auth.currentUser;
                if (!user && interviewResult.interview.userId.startsWith("guest_")) {
                    setIsGuest(true);
                }
            }
        } catch (error: any) {
            toast.error("Failed to load feedback");
            router.push("/");
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="text-center space-y-4">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary-100 mx-auto"></div>
                    <p className="text-light-500">Loading feedback...</p>
                </div>
            </div>
        );
    }

    if (!feedback) {
        return (
            <div className="text-center space-y-4">
                <h2>Feedback not found</h2>
                <Button onClick={() => router.push("/")}>Go Home</Button>
            </div>
        );
    }

    const getScoreColor = (score: number) => {
        if (score >= 8) return "text-green-500";
        if (score >= 6) return "text-yellow-500";
        return "text-red-500";
    };

    const getScoreBgColor = (score: number) => {
        if (score >= 8) return "bg-green-500/10 border-green-500/20";
        if (score >= 6) return "bg-yellow-500/10 border-yellow-500/20";
        return "bg-red-500/10 border-red-500/20";
    };

    return (
        <div className="max-w-5xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <Image src="/logo.svg" alt="Logo" width={38} height={32} />
                    <div>
                        <h1 className="text-3xl font-bold">Interview Feedback</h1>
                        {interview && (
                            <p className="text-light-500">
                                {interview.role} - {interview.level}
                            </p>
                        )}
                    </div>
                </div>
                <Link href="/">
                    <Button variant="outline">Back to Home</Button>
                </Link>
            </div>

            {/* Guest User Sign-Up Banner */}
            {isGuest && (
                <div className="bg-primary-100/10 border border-primary-100/20 p-6 rounded-lg">
                    <div className="flex items-start gap-4">
                        <div className="text-3xl">🎉</div>
                        <div className="flex-1 space-y-3">
                            <h3 className="font-semibold text-primary-100 text-lg">
                                Great job! Want to save your progress?
                            </h3>
                            <p className="text-light-400">
                                Create a free account to save your interview results, track your progress over time,
                                and access your feedback anytime.
                            </p>
                            <div className="flex gap-3">
                                <Link href="/sign-up">
                                    <Button className="btn-primary">Create Free Account</Button>
                                </Link>
                                <Link href="/sign-in">
                                    <Button variant="outline">Sign In</Button>
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Overall Score */}
            <div className="card-border">
                <div className="card p-8 text-center">
                    <h2 className="text-lg mb-4">Overall Score</h2>
                    <div
                        className={`inline-flex items-center justify-center w-32 h-32 rounded-full border-4 ${getScoreBgColor(
                            feedback.totalScore
                        )}`}
                    >
                        <span className={`text-5xl font-bold ${getScoreColor(feedback.totalScore)}`}>
                            {feedback.totalScore}
                        </span>
                        <span className="text-2xl text-light-500">/10</span>
                    </div>
                    <p className="mt-4 text-light-400">{feedback.finalAssessment}</p>
                </div>
            </div>

            {/* Category Scores */}
            <div className="card-border">
                <div className="card p-8">
                    <h2 className="text-xl font-bold mb-6">Performance Breakdown</h2>
                    <div className="space-y-4">
                        {feedback.categoryScores.map((category, index) => (
                            <div key={index} className="space-y-2">
                                <div className="flex justify-between items-center">
                                    <span className="font-medium">{category.name}</span>
                                    <span className={`font-bold ${getScoreColor(category.score)}`}>
                                        {category.score}/10
                                    </span>
                                </div>
                                <div className="w-full bg-light-700 rounded-full h-2">
                                    <div
                                        className={`h-2 rounded-full transition-all ${category.score >= 8
                                            ? "bg-green-500"
                                            : category.score >= 6
                                                ? "bg-yellow-500"
                                                : "bg-red-500"
                                            }`}
                                        style={{ width: `${(category.score / 10) * 100}%` }}
                                    />
                                </div>
                                {category.comment && (
                                    <p className="text-sm text-light-500">{category.comment}</p>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Strengths and Improvements */}
            <div className="grid md:grid-cols-2 gap-6">
                {/* Strengths */}
                <div className="card-border">
                    <div className="card p-6">
                        <div className="flex items-center gap-2 mb-4">
                            <div className="w-8 h-8 bg-green-500/20 rounded-full flex items-center justify-center">
                                <span className="text-green-500 text-xl">✓</span>
                            </div>
                            <h3 className="text-lg font-bold">Strengths</h3>
                        </div>
                        <ul className="space-y-2">
                            {feedback.strengths.map((strength, index) => (
                                <li key={index} className="flex items-start gap-2">
                                    <span className="text-green-500 mt-1">•</span>
                                    <span className="text-light-300">{strength}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* Areas for Improvement */}
                <div className="card-border">
                    <div className="card p-6">
                        <div className="flex items-center gap-2 mb-4">
                            <div className="w-8 h-8 bg-yellow-500/20 rounded-full flex items-center justify-center">
                                <span className="text-yellow-500 text-xl">!</span>
                            </div>
                            <h3 className="text-lg font-bold">Areas for Improvement</h3>
                        </div>
                        <ul className="space-y-2">
                            {feedback.areasForImprovement.map((area, index) => (
                                <li key={index} className="flex items-start gap-2">
                                    <span className="text-yellow-500 mt-1">•</span>
                                    <span className="text-light-300">{area}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>

            {/* Detailed Analysis */}
            {feedback.detailedAnalyses && feedback.detailedAnalyses.length > 0 && (
                <div className="card-border">
                    <div className="card p-8">
                        <h2 className="text-xl font-bold mb-6">Question-by-Question Analysis</h2>
                        <div className="space-y-6">
                            {feedback.detailedAnalyses.map((analysis: any, index: number) => (
                                <div key={index} className="border-l-4 border-primary-100 pl-4 space-y-3">
                                    <div className="flex items-start justify-between">
                                        <h4 className="font-semibold">Question {index + 1}</h4>
                                        <span className={`font-bold ${getScoreColor(analysis.totalScore)}`}>
                                            {analysis.totalScore}/10
                                        </span>
                                    </div>

                                    {analysis.improvedAnswer && (
                                        <div className="bg-light-800 p-4 rounded-lg">
                                            <p className="text-sm text-light-400 mb-2">Improved Answer:</p>
                                            <p className="text-light-200">{analysis.improvedAnswer}</p>
                                        </div>
                                    )}

                                    {analysis.tips && analysis.tips.length > 0 && (
                                        <div>
                                            <p className="text-sm text-light-400 mb-2">Tips:</p>
                                            <ul className="space-y-1">
                                                {analysis.tips.map((tip: string, tipIndex: number) => (
                                                    <li key={tipIndex} className="text-sm text-light-300 flex gap-2">
                                                        <span className="text-primary-100">→</span>
                                                        {tip}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Actions */}
            <div className="flex gap-4">
                <Link href="/interview/start" className="flex-1">
                    <Button className="btn w-full">Start New Interview</Button>
                </Link>
                <Link href="/" className="flex-1">
                    <Button variant="outline" className="w-full">
                        Back to Home
                    </Button>
                </Link>
            </div>
        </div>
    );
}
