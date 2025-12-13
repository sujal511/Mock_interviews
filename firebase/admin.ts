import { initializeApp, getApps , getApp, cert } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

const initFirebaseAdmin = () => {
    const apps = getApps();

    if(!apps.length){
        // Validate required environment variables
        const projectId = process.env.REACT_APP_PROJECT_ID;
        const clientEmail = process.env.REACT_APP_PROJECT_EMAIL;
        const privateKey = process.env.REACT_APP_PROJECT_PRIVATE_KEY?.replace(/\\n/g,"\n");

        // Check if all required variables are present
        if (!projectId || !clientEmail || !privateKey) {
            console.error('Missing Firebase Admin credentials in environment variables:');
            console.error('REACT_APP_PROJECT_ID:', projectId ? '✓ Set' : '✗ Missing');
            console.error('REACT_APP_PROJECT_EMAIL:', clientEmail ? '✓ Set' : '✗ Missing');
            console.error('REACT_APP_PROJECT_PRIVATE_KEY:', privateKey ? '✓ Set' : '✗ Missing');
            
            // Return dummy objects in development to prevent crashes
            if (process.env.NODE_ENV === 'development') {
                console.warn('Running in development mode without Firebase Admin credentials. Some features may not work.');
                return {
                    auth: null,
                    db: null
                };
            }
            
            throw new Error('Firebase Admin credentials are not properly configured. Please set REACT_APP_PROJECT_ID, REACT_APP_PROJECT_EMAIL, and REACT_APP_PROJECT_PRIVATE_KEY environment variables.');
        }

        initializeApp ({
            credential : cert({
                projectId,
                clientEmail,
                privateKey,
            })
        });
    }
    return {
        auth: getAuth(),
        db: getFirestore()
    };
};

export const {auth, db} = initFirebaseAdmin();