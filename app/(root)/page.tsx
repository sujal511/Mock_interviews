"use client";

import React, { useEffect, useState } from 'react'
import Link from "next/link";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import InterviewCard from "@/components/InterviewCard";
import { getUserInterviews } from "@/lib/actions/interview.action";
import { getFeedbackByInterviewId } from "@/lib/actions/feedback.action";
import { auth } from "@/firebase/client";
import { useRouter } from "next/navigation";

const Page = () => {
    const router = useRouter();
    const [interviews, setInterviews] = useState<Interview[]>([]);
    const [feedbacks, setFeedbacks] = useState<Record<string, Feedback>>({});
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState<any>(null);

    useEffect(() => {
        const unsubscribe = auth.onAuthStateChanged((currentUser) => {
            setUser(currentUser);
            if (currentUser) {
                loadInterviews(currentUser.uid);
            } else {
                setLoading(false);
            }
        });

        return () => unsubscribe();
    }, []);

    const loadInterviews = async (userId: string) => {
        try {
            const result = await getUserInterviews(userId, 10);

            if (result.success && result.interviews) {
                setInterviews(result.interviews);

                // Load feedback for each interview
                const feedbackPromises = result.interviews.map(async (interview) => {
                    const feedbackResult = await getFeedbackByInterviewId(interview.id);
                    return {
                        interviewId: interview.id,
                        feedback: feedbackResult.success ? feedbackResult.feedback : null,
                    };
                });

                const feedbackResults = await Promise.all(feedbackPromises);
                const feedbackMap: Record<string, Feedback> = {};
                feedbackResults.forEach((result) => {
                    if (result.feedback) {
                        feedbackMap[result.interviewId] = result.feedback;
                    }
                });
                setFeedbacks(feedbackMap);
            }
        } catch (error) {
            console.error("Error loading interviews:", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <section className={"card-cta"}>
                <div className="flex flex-col gap-6 max-w-lg">
                    <h2>Get Interview-Ready with AI-Powered Practice & Feedback</h2>
                    <p className={"text-lg"}>
                        Practice on real interview questions & get instant AI-powered feedback
                    </p>
                    <Button asChild className="btn-primary max-sm:w-full">
                        <Link href="/interview/start">
                            Start an Interview
                        </Link>
                    </Button>
                </div>
                <Image src={'/robot.png'} alt={"robo-dude"} width={400} height={400} className={"max-sm:hidden"} />
            </section>

            <section className={"flex flex-col gap-6 mt-8"}>
                <div className="flex justify-between items-center">
                    <h2>Your Interviews</h2>
                    {user && interviews.length > 0 && (
                        <Link href="/interview/new">
                            <Button className="btn-primary">Create New</Button>
                        </Link>
                    )}
                </div>

                {loading ? (
                    <div className="flex items-center justify-center py-12">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-100"></div>
                    </div>
                ) : !user ? (
                    <div className="card-border">
                        <div className="card p-8 text-center space-y-4">
                            <Image src="/user-avatar.png" alt="User" width={80} height={80} className="mx-auto" />
                            <h3>Sign in to view your interviews</h3>
                            <p className="text-light-500">
                                Create an account to start practicing with AI-powered mock interviews
                            </p>
                            <div className="flex gap-4 justify-center">
                                <Link href="/sign-in">
                                    <Button className="btn">Sign In</Button>
                                </Link>
                                <Link href="/sign-up">
                                    <Button variant="outline">Sign Up</Button>
                                </Link>
                            </div>
                        </div>
                    </div>
                ) : interviews.length === 0 ? (
                    <div className="card-border">
                        <div className="card p-8 text-center space-y-4">
                            <Image src="/robot.png" alt="Robot" width={100} height={100} className="mx-auto" />
                            <h3>No interviews yet</h3>
                            <p className="text-light-500">
                                Start your first AI-powered mock interview to improve your skills
                            </p>
                            <Link href="/interview/new">
                                <Button className="btn">Create Your First Interview</Button>
                            </Link>
                        </div>
                    </div>
                ) : (
                    <div className="interviews-section">
                        {interviews.map((interview) => (
                            <InterviewCard
                                key={interview.id}
                                interviewId={interview.id}
                                userId={interview.userId}
                                role={interview.role}
                                type={interview.type}
                                techstack={interview.techstack}
                                createdAt={interview.createdAt}
                                feedback={feedbacks[interview.id] || null}
                            />
                        ))}
                    </div>
                )}
            </section>
        </>
    )
}
export default Page
