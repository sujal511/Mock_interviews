"use client";

import React, { ReactNode, useEffect, useState } from 'react'
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { auth } from "@/firebase/client";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

const RootLayout = ({ children }: { children: ReactNode }) => {
    const router = useRouter();
    const [user, setUser] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = auth.onAuthStateChanged((currentUser) => {
            setUser(currentUser);
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const handleSignOut = async () => {
        try {
            await auth.signOut();
            toast.success("Signed out successfully");
            router.push("/");
        } catch (error) {
            toast.error("Failed to sign out");
        }
    };

    return (
        <div className="min-h-screen pattern">
            <nav className="flex items-center justify-between px-8 py-4 max-sm:px-4">
                <Link href="/" className="flex items-center gap-2">
                    <Image src="/logo.svg" alt="Logo" width={38} height={32} />
                    <h2 className="text-primary-100 text-xl font-semibold">PrepWise</h2>
                </Link>

                <div className="flex items-center gap-3">
                    {!loading && (
                        <>
                            {user ? (
                                <>
                                    <Link href="/interview/start">
                                        <Button className="btn-primary">
                                            Start Interview
                                        </Button>
                                    </Link>
                                    <div className="flex items-center gap-2">
                                        <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                                            <span className="text-dark-100 font-semibold text-sm">
                                                {user.email?.[0].toUpperCase()}
                                            </span>
                                        </div>
                                    </div>
                                    <Button
                                        onClick={handleSignOut}
                                        variant="outline"
                                        size="sm"
                                    >
                                        Sign Out
                                    </Button>
                                </>
                            ) : (
                                <>
                                    <Link href="/interview/start">
                                        <Button className="btn-primary">
                                            Start Interview
                                        </Button>
                                    </Link>
                                    <Link href="/sign-in">
                                        <Button variant="outline">
                                            Sign In
                                        </Button>
                                    </Link>
                                    <Link href="/sign-up">
                                        <Button className="btn-primary">
                                            Sign Up
                                        </Button>
                                    </Link>
                                </>
                            )}
                        </>
                    )}
                </div>
            </nav>
            <main className="mx-auto max-w-7xl px-8 py-8 max-sm:px-4">
                {children}
            </main>
        </div>
    )
}
export default RootLayout
