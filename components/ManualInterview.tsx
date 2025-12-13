"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import Image from "next/image";

interface ManualInterviewProps {
    questions: string[];
    onComplete: (answers: Array<{ question: string; answer: string }>) => void;
    onCancel: () => void;
}

export default function ManualInterview({
    questions,
    onComplete,
    onCancel,
}: ManualInterviewProps) {
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [currentAnswer, setCurrentAnswer] = useState("");
    const [answers, setAnswers] = useState<Array<{ question: string; answer: string }>>([]);
    const [isProcessing, setIsProcessing] = useState(false);

    const saveAnswer = () => {
        const answer = currentAnswer.trim();

        if (!answer) {
            toast.error("Please provide an answer");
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
            toast.success("Answer saved! Next question.");
        } else {
            // Interview complete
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
            toast.info("Question skipped");
        } else {
            setIsProcessing(true);
            toast.success("Interview complete! Analyzing your answers...");
            onComplete(newAnswers);
        }
    };

    const goToPrevious = () => {
        if (currentQuestionIndex > 0) {
            // Remove last answer
            const newAnswers = answers.slice(0, -1);
            setAnswers(newAnswers);
            setCurrentQuestionIndex(currentQuestionIndex - 1);
            setCurrentAnswer(newAnswers[currentQuestionIndex - 1]?.answer || "");
        }
    };

    const progress = ((answers.length) / questions.length) * 100;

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

            {/* Current Question */}
            <div className="card-border">
                <div className="card p-8 space-y-6">
                    <div className="flex items-start gap-4">
                        <div className="bg-primary-100 text-dark-900 rounded-full w-10 h-10 flex items-center justify-center font-bold flex-shrink-0">
                            {currentQuestionIndex + 1}
                        </div>
                        <div className="flex-1 space-y-4">
                            <h2 className="text-2xl font-semibold">{questions[currentQuestionIndex]}</h2>

                            {/* Answer Input */}
                            <div className="space-y-2">
                                <label className="text-sm text-light-400">Your Answer:</label>
                                <textarea
                                    value={currentAnswer}
                                    onChange={(e) => setCurrentAnswer(e.target.value)}
                                    placeholder="Type your answer here..."
                                    className="w-full min-h-[200px] p-4 bg-light-800 border border-light-700 rounded-lg focus:border-primary-100 focus:outline-none resize-none"
                                    autoFocus
                                />
                                <div className="flex justify-between text-xs text-light-500">
                                    <span>{currentAnswer.length} characters</span>
                                    <span>{currentAnswer.split(/\s+/).filter(w => w).length} words</span>
                                </div>
                            </div>

                            {/* Controls */}
                            <div className="flex gap-3">
                                {currentQuestionIndex > 0 && (
                                    <Button
                                        onClick={goToPrevious}
                                        variant="outline"
                                    >
                                        ← Previous
                                    </Button>
                                )}
                                <Button
                                    onClick={skipQuestion}
                                    variant="outline"
                                >
                                    Skip
                                </Button>
                                <Button
                                    onClick={saveAnswer}
                                    className="btn-primary flex-1"
                                    disabled={!currentAnswer.trim()}
                                >
                                    {currentQuestionIndex < questions.length - 1 ? "Save & Continue →" : "Submit Interview"}
                                </Button>
                            </div>
                        </div>
                    </div>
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
                                    <p className="text-xs text-green-500">✓ Answered ({item.answer.length} chars)</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Cancel Button */}
            <Button onClick={onCancel} variant="outline" className="w-full">
                Cancel Interview
            </Button>
        </div>
    );
}
