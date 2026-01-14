import { initializeApp, getApps, getApp, FirebaseApp } from "firebase/app";
import { getAuth, Auth } from "firebase/auth";
import { getFirestore, Firestore, enableMultiTabIndexedDbPersistence } from "firebase/firestore";
import { getFunctions, Functions } from "firebase/functions";
import { getMessaging, Messaging } from "firebase/messaging";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

let app: FirebaseApp;
let authInstance: Auth;
let dbInstance: Firestore;
let functionsInstance: Functions;
let messagingInstance: Messaging | null = null;

function initializeFirebase() {
    if (!getApps().length) {
        if (
          !firebaseConfig.apiKey ||
          !firebaseConfig.authDomain ||
          !firebaseConfig.projectId
        ) {
          // This error is thrown if the .env file is not configured correctly
          // It's a client-side error, so it will be visible in the browser console
          throw new Error("Firebase configuration is missing or incomplete. Please check your environment variables.");
        }
        app = initializeApp(firebaseConfig);
        authInstance = getAuth(app);
        dbInstance = getFirestore(app);
        functionsInstance = getFunctions(app);

        if (typeof window !== 'undefined') {
            try {
              enableMultiTabIndexedDbPersistence(dbInstance)
                .catch((err) => {
                  if (err.code === 'failed-precondition') {
                    console.warn('Firebase persistence failed to enable. This can happen if multiple tabs are open.');
                  } else if (err.code === 'unimplemented') {
                    console.warn('Firebase persistence is not available in this environment.');
                  }
                });
            } catch (err) {
                console.error("Error enabling Firestore persistence:", err);
            }

            try {
                messagingInstance = getMessaging(app);
            } catch (err) {
                console.error("Error initializing Firebase Messaging:", err);
            }
        }
    } else {
        app = getApp();
        authInstance = getAuth(app);
        dbInstance = getFirestore(app);
        functionsInstance = getFunctions(app);
        if (typeof window !== 'undefined' && !messagingInstance) {
           try {
                messagingInstance = getMessaging(app);
            } catch (err) {
                console.error("Error initializing Firebase Messaging on existing app:", err);
            }
        }
    }
}


function getAppInstance() {
  if (!app) initializeFirebase();
  return app;
}

function getAuthInstance() {
  if (!authInstance) initializeFirebase();
  return authInstance;
}

function getDbInstance() {
  if (!dbInstance) initializeFirebase();
  return dbInstance;
}

function getFunctionsInstance() {
  if (!functionsInstance) initializeFirebase();
  return functionsInstance;
}

function getMessagingInstance() {
  if (!messagingInstance) initializeFirebase();
  return messagingInstance;
}

export { getAppInstance as app, getAuthInstance as auth, getDbInstance as db, getFunctionsInstance as functions, getMessagingInstance as messaging };