import React from 'react'
import dayjs from "dayjs";
import Image from "next/image";
import {getRandomInterviewCover} from "@/lib/utils";
import {Button} from "@/components/ui/button";
import Link from "next/link";

// Define the types directly in the component file to avoid import issues
interface Feedback {
  id: string;
  interviewId: string;
  totalScore: number;
  categoryScores: Array<{
    name: string;
    score: number;
    comment: string;
  }>;
  strengths: string[];
  areasForImprovement: string[];
  finalAssessment: string;
  createdAt: string;
}

interface InterviewCardProps {
  interviewId?: string;
  userId?: string;
  role: string;
  type: string;
  techstack: string[];
  createdAt?: string;
  feedback?: Feedback | null;
}

const InterviewCard = ({ interviewId, userId, role, type, techstack, createdAt, feedback }: InterviewCardProps) => {
    const normalizedType =/mix/gi.test(type) ? 'Mixed' : type;
    const formattedDate = dayjs(feedback?.createdAt || createdAt || new Date()).format('MMM D, YYYY');
    // Always pass a seed to avoid hydration mismatches
    const coverImage = getRandomInterviewCover(interviewId || role || 'default');

    return (
        <div className={"card-border w-[360px] max-sm:w-full min-h-96"}>
            <div className="card-interview">
                <div>
                    <div className="absolute top-0 right-0 w-fit px-4 py-2 rounded-bl-lg bg-light-600">
                        <p className={"badge-text"}> {normalizedType}</p>
                    </div>
                    <Image src={coverImage} alt={"cover image"}
                           width={90} height={90} className={"rounded-full object-cover size-[90px] "} />


                    <h3 className={"mt-5 capitalize"}>
                        {role} Interview
                    </h3>
                    <div className={"flex flex-row gap-5 mt-3"}>
                        <div className={"flex flex-row gap-2"}>
                            <Image src={"/calendar.svg"} alt={"calendar"} width={22} height={22} />
                            <p>{formattedDate}</p>
                        </div>
                        <div className={"flex flex-row gap-2 items-center"}>
                            <Image src={"/star.svg"} alt={"star"} width={22} height={22} />
                            <p>{feedback?.totalScore || '---'}/100</p>
                        </div>


                    </div>
                    <p className={"line-clamp-2 mt-5"}>
                        {feedback?.finalAssessment || "You haven't taken the interview yet. " +
                            "Take it now to improve your skills."}
                    </p>
                </div>
                <div className={"flex flex-row justify-between items-center mt-4"}>
                    <div className="flex gap-1">
                        {techstack.slice(0, 3).map((tech: string, index: number) => (
                            <div key={index} className="tech-icon bg-light-700 px-2 py-1 rounded">
                                <span className="text-xs">{tech}</span>
                            </div>
                        ))}
                    </div>

                    <Button className="btn-primary" asChild>
                        <Link
                            href={
                                feedback
                                    ? `/interview/${interviewId}/feedback`
                                    : `/interview/${interviewId}`
                            }
                        >
                            {feedback ? "View Feedback" : "Take Interview"}
                        </Link>
                    </Button>


                </div>
            </div>

        </div>
    )
}
export default InterviewCard