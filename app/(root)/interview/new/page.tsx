"use client";

import React, { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { createInterview } from "@/lib/actions/interview.action";
import { auth } from "@/firebase/client";
import Image from "next/image";

const TECH_STACK_OPTIONS = [
    "React",
    "Next.js",
    "TypeScript",
    "JavaScript",
    "Node.js",
    "Python",
    "Java",
    "C++",
    "MongoDB",
    "PostgreSQL",
    "MySQL",
    "Firebase",
    "AWS",
    "Docker",
    "Kubernetes",
];

const LEVELS = ["Junior", "Mid", "Senior"];
const TYPES = ["Technical", "Behavioral", "Mixed"];

export default function NewInterviewPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const mode = searchParams.get("mode") || "voice";
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        role: "",
        level: "Mid",
        type: "Mixed",
        techStack: [] as string[],
        amount: 5,
    });

    const handleTechStackToggle = (tech: string) => {
        setFormData((prev) => ({
            ...prev,
            techStack: prev.techStack.includes(tech)
                ? prev.techStack.filter((t) => t !== tech)
                : [...prev.techStack, tech],
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!formData.role.trim()) {
            toast.error("Please enter a job role");
            return;
        }

        if (formData.techStack.length === 0) {
            toast.error("Please select at least one technology");
            return;
        }

        if (formData.amount < 1 || formData.amount > 10) {
            toast.error("Number of questions must be between 1 and 10");
            return;
        }

        setLoading(true);

        try {
            const user = auth.currentUser;
            const userId = user ? user.uid : `guest_${Date.now()}`;

            const result = await createInterview({
                userId,
                ...formData,
            });

            if (result.success && result.interviewId) {
                toast.success("Interview created successfully!");
                router.push(`/interview/${result.interviewId}?mode=${mode}`);
            } else {
                toast.error(result.message || "Failed to create interview");
            }
        } catch (error: any) {
            toast.error(error.message || "An error occurred");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto">
            <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                    <Image src="/logo.svg" alt="Logo" width={38} height={32} />
                    <h1 className="text-3xl font-bold">Create New Interview</h1>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 bg-primary-100/10 rounded-lg">
                    <Image
                        src={mode === "voice" ? "/tech.svg" : "/logo.svg"}
                        alt="Mode"
                        width={20}
                        height={20}
                    />
                    <span className="text-sm font-medium">
                        {mode === "voice" ? "Voice Mode" : "Manual Mode"}
                    </span>
                </div>
            </div>

            <div className="card-border">
                <form onSubmit={handleSubmit} className="card p-8 space-y-6">
                    {/* Job Role */}
                    <div className="space-y-2">
                        <Label htmlFor="role">Job Role *</Label>
                        <Input
                            id="role"
                            placeholder="e.g., Frontend Developer, Data Scientist"
                            value={formData.role}
                            onChange={(e) =>
                                setFormData({ ...formData, role: e.target.value })
                            }
                            required
                        />
                    </div>

                    {/* Level */}
                    <div className="space-y-2">
                        <Label>Experience Level *</Label>
                        <div className="flex gap-3">
                            {LEVELS.map((level) => (
                                <button
                                    key={level}
                                    type="button"
                                    onClick={() => setFormData({ ...formData, level })}
                                    className={`px-6 py-2 rounded-lg border transition-all ${formData.level === level
                                        ? "bg-primary-100 border-primary-100 text-dark-900"
                                        : "border-light-700 hover:border-primary-100"
                                        }`}
                                >
                                    {level}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Interview Type */}
                    <div className="space-y-2">
                        <Label>Interview Type *</Label>
                        <div className="flex gap-3">
                            {TYPES.map((type) => (
                                <button
                                    key={type}
                                    type="button"
                                    onClick={() => setFormData({ ...formData, type })}
                                    className={`px-6 py-2 rounded-lg border transition-all ${formData.type === type
                                        ? "bg-primary-100 border-primary-100 text-dark-900"
                                        : "border-light-700 hover:border-primary-100"
                                        }`}
                                >
                                    {type}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Tech Stack */}
                    <div className="space-y-2">
                        <Label>Tech Stack * (Select at least one)</Label>
                        <div className="flex flex-wrap gap-2">
                            {TECH_STACK_OPTIONS.map((tech) => (
                                <button
                                    key={tech}
                                    type="button"
                                    onClick={() => handleTechStackToggle(tech)}
                                    className={`px-4 py-2 rounded-lg border text-sm transition-all ${formData.techStack.includes(tech)
                                        ? "bg-primary-100 border-primary-100 text-dark-900"
                                        : "border-light-700 hover:border-primary-100"
                                        }`}
                                >
                                    {tech}
                                </button>
                            ))}
                        </div>
                        {formData.techStack.length > 0 && (
                            <p className="text-sm text-light-500">
                                Selected: {formData.techStack.join(", ")}
                            </p>
                        )}
                    </div>

                    {/* Number of Questions */}
                    <div className="space-y-2">
                        <Label htmlFor="amount">Number of Questions *</Label>
                        <Input
                            id="amount"
                            type="number"
                            min="1"
                            max="10"
                            value={formData.amount}
                            onChange={(e) =>
                                setFormData({ ...formData, amount: parseInt(e.target.value) })
                            }
                            required
                        />
                        <p className="text-sm text-light-500">Between 1 and 10 questions</p>
                    </div>

                    {/* Submit Button */}
                    <div className="flex gap-4 pt-4">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => router.push("/")}
                            disabled={loading}
                            className="flex-1"
                        >
                            Cancel
                        </Button>
                        <Button type="submit" disabled={loading} className="btn flex-1">
                            {loading ? "Creating Interview..." : "Create Interview"}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}
