"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";

export default function InterviewStartPage() {
    const router = useRouter();

    return (
        <div className="max-w-4xl mx-auto">
            <div className="space-y-8">
                {/* Header */}
                <div className="text-center space-y-4">
                    <h1 className="text-4xl font-bold">Choose Your Interview Mode</h1>
                    <p className="text-light-500 text-lg">
                        Select how you'd like to practice your interview
                    </p>
                </div>

                {/* Mode Selection Cards */}
                <div className="grid md:grid-cols-2 gap-6">
                    {/* Voice Interview */}
                    <div className="card-border hover:border-primary-100 transition-all cursor-pointer group">
                        <div className="card p-8 space-y-6 h-full flex flex-col">
                            <div className="flex-1 space-y-4">
                                <div className="bg-primary-100/10 w-20 h-20 rounded-2xl flex items-center justify-center mx-auto group-hover:scale-110 transition-transform">
                                    <Image
                                        src="/tech.svg"
                                        alt="Voice"
                                        width={40}
                                        height={40}
                                    />
                                </div>

                                <div className="text-center space-y-2">
                                    <h2 className="text-2xl font-bold">Voice Interview</h2>
                                    <p className="text-light-500">
                                        AI asks questions via voice, you answer by speaking
                                    </p>
                                </div>

                                <div className="space-y-2 text-sm">
                                    <div className="flex items-start gap-2">
                                        <span className="text-green-500">✓</span>
                                        <span>Real interview experience</span>
                                    </div>
                                    <div className="flex items-start gap-2">
                                        <span className="text-green-500">✓</span>
                                        <span>AI speaks questions out loud</span>
                                    </div>
                                    <div className="flex items-start gap-2">
                                        <span className="text-green-500">✓</span>
                                        <span>Answer using your voice</span>
                                    </div>
                                    <div className="flex items-start gap-2">
                                        <span className="text-green-500">✓</span>
                                        <span>Automatic transcription</span>
                                    </div>
                                </div>
                            </div>

                            <Button
                                onClick={() => router.push("/interview/new?mode=voice")}
                                className="btn-primary w-full"
                            >
                                Start Voice Interview
                            </Button>
                        </div>
                    </div>

                    {/* Manual Interview */}
                    <div className="card-border hover:border-primary-100 transition-all cursor-pointer group">
                        <div className="card p-8 space-y-6 h-full flex flex-col">
                            <div className="flex-1 space-y-4">
                                <div className="bg-primary-100/10 w-20 h-20 rounded-2xl flex items-center justify-center mx-auto group-hover:scale-110 transition-transform">
                                    <Image
                                        src="/logo.svg"
                                        alt="Manual"
                                        width={40}
                                        height={40}
                                    />
                                </div>

                                <div className="text-center space-y-2">
                                    <h2 className="text-2xl font-bold">Manual Interview</h2>
                                    <p className="text-light-500">
                                        Read questions and type your answers
                                    </p>
                                </div>

                                <div className="space-y-2 text-sm">
                                    <div className="flex items-start gap-2">
                                        <span className="text-green-500">✓</span>
                                        <span>Take your time to think</span>
                                    </div>
                                    <div className="flex items-start gap-2">
                                        <span className="text-green-500">✓</span>
                                        <span>Type detailed answers</span>
                                    </div>
                                    <div className="flex items-start gap-2">
                                        <span className="text-green-500">✓</span>
                                        <span>Edit before submitting</span>
                                    </div>
                                    <div className="flex items-start gap-2">
                                        <span className="text-green-500">✓</span>
                                        <span>No microphone needed</span>
                                    </div>
                                </div>
                            </div>

                            <Button
                                onClick={() => router.push("/interview/new?mode=manual")}
                                className="btn w-full"
                            >
                                Start Manual Interview
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Info Banner */}
                <div className="bg-blue-500/10 border border-blue-500/20 p-6 rounded-lg">
                    <div className="flex items-start gap-4">
                        <div className="text-2xl">💡</div>
                        <div className="flex-1 space-y-2">
                            <h3 className="font-semibold text-blue-400">Guest Mode Available</h3>
                            <p className="text-sm text-light-400">
                                You can start practicing immediately without signing in. After completing your interview,
                                you'll have the option to create an account to save your results and track your progress.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Back Button */}
                <div className="text-center">
                    <Link href="/">
                        <Button variant="outline">
                            Back to Dashboard
                        </Button>
                    </Link>
                </div>
            </div>
        </div>
    );
}
