'use server';

import { db, auth } from "@/firebase/admin";
import { cookies } from "next/headers";
// Types are globally available from index.d.ts, so we don't need to import them

const ONE_WEEK = 60 * 60 * 24 * 7;

// Helper function to ensure Firebase is initialized
const getFirebaseServices = () => {
    if (!auth || !db) {
        throw new Error('Firebase Admin is not properly initialized. Please check your environment variables.');
    }
    return { auth, db };
};

export async function signUp(params: SignUpParams) {
    // Check if Firebase is initialized
    let firebaseAuth, firebaseDb;
    try {
        const services = getFirebaseServices();
        firebaseAuth = services.auth;
        firebaseDb = services.db;
    } catch (e) {
        console.error('Firebase not initialized:', e);
        return {
            success: false,
            message: 'Authentication service is not available. Please check server configuration.',
        };
    }

    const { uid, name, email } = params;

    try {
        const userRecord = await firebaseDb.collection('users').doc(uid).get();

        if (userRecord.exists) {
            return {
                success: false,
                message: 'User already exists. Please sign in instead.',
            }
        }
        await firebaseDb.collection('users').doc(uid).set({
            name,
            email,
            createdAt: new Date().toISOString(),
        })

        return {
            success: true,
            message: 'Account created successfully. please sign in',
        }
    } catch (e: any) {
        console.error('Error creating user', e);

        if (e.code === 'auth/email-already-exists') {
            return {
                success: false,
                message: 'This email already in use.',
            }
        }

        return {
            success: false,
            message: 'Failed to create an account: ' + (e.message || 'Unknown error'),
        }
    }
}

export async function signIn(params: SignInParams) {
    // Check if Firebase is initialized
    let firebaseAuth;
    try {
        const services = getFirebaseServices();
        firebaseAuth = services.auth;
    } catch (e: any) {
        console.error('Firebase not initialized:', e);
        return {
            success: false,
            message: 'Authentication service is not available. Please check server configuration.',
        };
    }

    const { email, idToken } = params;

    try {
        // Verify the ID token first
        const decodedToken = await firebaseAuth.verifyIdToken(idToken);

        if (!decodedToken) {
            return {
                success: false,
                message: 'Invalid authentication token.',
            }
        }

        const userRecord = await firebaseAuth.getUserByEmail(email);

        if (!userRecord) {
            return {
                success: false,
                message: 'User does not exist. Please sign up instead.',
            }
        }

        await setSessionCookie(idToken);
        return {
            success: true,
            message: 'Signed in successfully.',
        }
    } catch (e: any) {
        console.log("Server sign in error:", e);

        // Provide more specific error messages
        if (e.code === 'auth/user-not-found') {
            return {
                success: false,
                message: 'No account found with this email address.',
            }
        } else if (e.code === 'auth/invalid-id-token') {
            return {
                success: false,
                message: 'Invalid authentication token.',
            }
        } else {
            return {
                success: false,
                message: 'Failed to sign in: ' + (e.message || 'Unknown error'),
            }
        }
    }
}

export async function setSessionCookie(idToken: string) {
    // Check if Firebase is initialized
    let firebaseAuth;
    try {
        const services = getFirebaseServices();
        firebaseAuth = services.auth;
    } catch (e) {
        console.error('Firebase not initialized:', e);
        throw new Error('Authentication service is not available. Please check server configuration.');
    }

    const cookieStore = await cookies();

    const sessionCookie = await firebaseAuth.createSessionCookie(idToken, {
        expiresIn: ONE_WEEK * 1000,
    });

    cookieStore.set('session', sessionCookie, {
        maxAge: ONE_WEEK,
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        path: '/',
        sameSite: 'lax'
    })
}