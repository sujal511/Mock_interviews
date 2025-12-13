"use client";

import React, { useEffect, useState, useRef } from "react";
import Vapi from "@vapi-ai/web";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import Image from "next/image";

interface VoiceInterviewProps {
    questions: string[];
    onComplete: (answers: Array<{ question: string; answer: string }>) => void;
    onCancel: () => void;
}

export default function VoiceInterview({
    questions,
    onComplete,
    onCancel,
}: VoiceInterviewProps) {
    const [vapi, setVapi] = useState<Vapi | null>(null);
    const [isCallActive, setIsCallActive] = useState(false);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [currentAnswer, setCurrentAnswer] = useState("");
    const [answers, setAnswers] = useState<Array<{ question: string; answer: string }>>([]);
    const [isProcessing, setIsProcessing] = useState(false);
    const [permissionGranted, setPermissionGranted] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const answerRef = useRef("");

    useEffect(() => {
        // Request microphone permission
        navigator.mediaDevices
            .getUserMedia({ audio: true })
            .then(() => {
                setPermissionGranted(true);
                toast.success("Microphone access granted");
            })
            .catch((error) => {
                console.error("Microphone permission denied:", error);
                toast.error("Microphone access is required for voice interviews");
            });

        // Initialize Vapi
        const vapiInstance = new Vapi(process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY!);

        vapiInstance.on("call-start", () => {
            console.log("Call started");
            setIsCallActive(true);
        });

        vapiInstance.on("call-end", () => {
            console.log("Call ended");
            setIsCallActive(false);
            setIsListening(false);
        });

        vapiInstance.on("speech-start", () => {
            console.log("User started speaking");
            setIsListening(true);
        });

        vapiInstance.on("speech-end", () => {
            console.log("User stopped speaking");
            setIsListening(false);
        });

        vapiInstance.on("message", (message: any) => {
            console.log("Vapi message:", message);

            // Handle user transcript
            if (message.type === "transcript" && message.transcriptType === "final") {
                const text = message.transcript?.trim();
                if (text) {
                    answerRef.current = text;
                    setCurrentAnswer(text);
                }
            }
        });

        vapiInstance.on("error", (error: any) => {
            console.error("Vapi error:", error);
            toast.error("Voice call error occurred");
        });

        setVapi(vapiInstance);

        return () => {
            vapiInstance.stop();
        };
    }, []);

    // Speak question using text-to-speech
    const speakQuestion = async (questionText: string) => {
        if (!vapi) return;

        try {
            // Use Vapi to speak the question
            await vapi.send({
                type: "add-message",
                message: {
                    role: "system",
                    content: questionText,
                },
            });
        } catch (error) {
            console.error("Failed to speak question:", error);
        }
    };

    const startInterview = async () => {
        if (!vapi || !permissionGranted) {
            toast.error("Microphone not ready");
            return;
        }

        try {
            // Start Vapi call with assistant
            await vapi.start({
                name: "Interview Assistant",
                model: {
                    provider: "openai",
                    model: "gpt-3.5-turbo",
                    messages: [
                        {
                            role: "system",
                            content: "You are an AI interview assistant. Listen to the candidate's answers and acknowledge them briefly. Keep responses under 10 words."
                        }
                    ]
                },
                voice: {
                    provider: "11labs",
                    voiceId: "21m00Tcm4TlvDq8ikWAM",
                },
                transcriber: {
                    provider: "deepgram",
                    model: "nova-2",
                    language: "en",
                },
                firstMessage: `Hello! Let's begin your interview. Here's the first question: ${questions[0]}`,
            });

            toast.success("Interview started!");
        } catch (error) {
            console.error("Failed to start interview:", error);
            toast.error("Failed to start interview. Please check your Vapi configuration.");
        }
    };

    const saveAnswer = () => {
        const answer = answerRef.current.trim();

        if (!answer) {
            toast.error("Please provide an answer first");
            return;
        }

        const newAnswers = [
            ...answers,
            { question: questions[currentQuestionIndex], answer },
        ];
        setAnswers(newAnswers);

        // Move to next question or complete
        if (currentQuestionIndex < questions.length - 1) {
            setCurrentQuestionIndex(currentQuestionIndex + 1);
            setCurrentAnswer("");
            answerRef.current = "";

            // Speak next question
            if (vapi && isCallActive) {
                vapi.send({
                    type: "add-message",
                    message: {
                        role: "system",
                        content: `Next question: ${questions[currentQuestionIndex + 1]}`,
                    },
                });
            }

            toast.success("Answer saved! Next question.");
        } else {
            // Interview complete
            if (vapi) {
                vapi.stop();
            }
            setIsProcessing(true);
            toast.success("Interview complete! Analyzing your answers...");
            onComplete(newAnswers);
        }
    };

    const skipQuestion = () => {
        const newAnswers = [
            ...answers,
            {
                question: questions[currentQuestionIndex],
                answer: "No answer provided",
            },
        ];
        setAnswers(newAnswers);

        if (currentQuestionIndex < questions.length - 1) {
            setCurrentQuestionIndex(currentQuestionIndex + 1);
            setCurrentAnswer("");
            answerRef.current = "";
            toast.info("Question skipped");
        } else {
            if (vapi) {
                vapi.stop();
            }
            setIsProcessing(true);
            toast.success("Interview complete! Analyzing your answers...");
            onComplete(newAnswers);
        }
    };

    const endInterview = () => {
        if (vapi) {
            vapi.stop();
        }

        if (answers.length > 0) {
            if (confirm("End interview and analyze current answers?")) {
                setIsProcessing(true);
                onComplete(answers);
            }
        } else {
            onCancel();
        }
    };

    const progress = ((answers.length) / questions.length) * 100;

    if (!permissionGranted) {
        return (
            <div className="card-border">
                <div className="card p-8 text-center space-y-4">
                    <Image
                        src="/tech.svg"
                        alt="Microphone"
                        width={80}
                        height={80}
                        className="mx-auto"
                    />
                    <h3>Microphone Access Required</h3>
                    <p className="text-light-500">
                        Please allow microphone access to start the voice interview.
                    </p>
                    <Button onClick={onCancel} variant="outline">
                        Go Back
                    </Button>
                </div>
            </div>
        );
    }

    if (isProcessing) {
        return (
            <div className="card-border">
                <div className="card p-8 text-center space-y-4">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary-100 mx-auto"></div>
                    <h3>Analyzing Your Answers...</h3>
                    <p className="text-light-500">
                        Gemini AI is evaluating your responses. This may take a moment.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Progress Bar */}
            <div className="space-y-2">
                <div className="flex justify-between text-sm">
                    <span>
                        Question {currentQuestionIndex + 1} of {questions.length}
                    </span>
                    <span>{Math.round(progress)}% Complete</span>
                </div>
                <div className="w-full bg-light-700 rounded-full h-2">
                    <div
                        className="bg-primary-100 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${progress}%` }}
                    />
                </div>
            </div>

            {/* Interview Interface */}
            <div className="card-border">
                <div className="card p-8 space-y-6">
                    {/* AI Interviewer Header */}
                    <div className="flex items-center justify-between pb-4 border-b border-light-700">
                        <div className="flex items-center gap-4">
                            <div className="relative">
                                <div className="bg-primary-100 text-dark-900 rounded-full w-16 h-16 flex items-center justify-center">
                                    <Image src="/logo.svg" alt="AI" width={32} height={32} />
                                </div>
                                {isListening && (
                                    <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-red-500 rounded-full animate-pulse"></div>
                                )}
                            </div>
                            <div>
                                <h3 className="font-semibold">AI Interviewer</h3>
                                <p className="text-sm text-light-500">
                                    {!isCallActive ? "Ready to start" : isListening ? "Listening..." : "Waiting for your answer"}
                                </p>
                            </div>
                        </div>

                        {isCallActive && (
                            <div className="flex items-center gap-2">
                                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                                <span className="text-sm text-green-500">Live</span>
                            </div>
                        )}
                    </div>

                    {/* Current Question */}
                    <div className="space-y-4">
                        <div className="flex items-start gap-3">
                            <div className="bg-primary-100 text-dark-900 rounded-full w-8 h-8 flex items-center justify-center font-bold flex-shrink-0 text-sm">
                                {currentQuestionIndex + 1}
                            </div>
                            <div className="flex-1">
                                <h2 className="text-xl font-semibold">{questions[currentQuestionIndex]}</h2>
                            </div>
                        </div>

                        {/* Current Answer Display */}
                        {currentAnswer && (
                            <div className="bg-light-800 p-4 rounded-lg border-l-4 border-primary-100">
                                <p className="text-xs text-light-400 mb-2">Your Answer:</p>
                                <p className="text-light-100">{currentAnswer}</p>
                            </div>
                        )}

                        {!isCallActive && (
                            <div className="bg-light-800 p-4 rounded-lg text-center">
                                <p className="text-light-400">Click "Start Interview" to begin voice interaction</p>
                            </div>
                        )}
                    </div>

                    {/* Controls */}
                    <div className="space-y-3">
                        {!isCallActive ? (
                            <Button
                                onClick={startInterview}
                                className="btn-primary w-full"
                                disabled={isProcessing}
                            >
                                <Image
                                    src="/tech.svg"
                                    alt="Mic"
                                    width={20}
                                    height={20}
                                    className="mr-2"
                                />
                                Start Interview
                            </Button>
                        ) : (
                            <div className="flex gap-3">
                                <Button
                                    onClick={saveAnswer}
                                    className="btn-primary flex-1"
                                    disabled={!currentAnswer}
                                >
                                    Save Answer & Continue
                                </Button>
                                <Button
                                    onClick={skipQuestion}
                                    variant="outline"
                                >
                                    Skip
                                </Button>
                            </div>
                        )}

                        {isCallActive && (
                            <Button
                                onClick={endInterview}
                                variant="destructive"
                                className="w-full"
                            >
                                End Interview
                            </Button>
                        )}
                    </div>

                    {isCallActive && (
                        <div className="bg-blue-500/10 border border-blue-500/20 p-3 rounded-lg">
                            <p className="text-sm text-blue-400">
                                💡 The AI will ask the question. Speak your answer naturally, then click "Save Answer & Continue"
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {/* Answered Questions Summary */}
            {answers.length > 0 && (
                <div className="card-border">
                    <div className="card p-6 space-y-3">
                        <h3 className="font-semibold">Completed ({answers.length}/{questions.length})</h3>
                        <div className="space-y-2 max-h-60 overflow-y-auto">
                            {answers.map((item, index) => (
                                <div key={index} className="bg-light-800 p-3 rounded-lg">
                                    <p className="text-sm text-light-400 mb-1">Q{index + 1}: {item.question}</p>
                                    <p className="text-xs text-green-500">✓ Answered</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Cancel Button */}
            {!isCallActive && (
                <Button onClick={onCancel} variant="outline" className="w-full">
                    Cancel Interview
                </Button>
            )}
        </div>
    );
}
