import { initializeApp, getApps, getApp, FirebaseOptions, FirebaseApp } from "firebase/app";
import { getAuth, Auth } from "firebase/auth";
import { getFirestore, enableMultiTabIndexedDbPersistence, Firestore } from "firebase/firestore";
import { getFunctions, Functions } from "firebase/functions";
import { getMessaging, Messaging } from "firebase/messaging";

let app: FirebaseApp;
let auth: Auth;
let db: Firestore;
let functions: Functions;
let messaging: Messaging | null = null;

const getFirebaseConfig = (): FirebaseOptions => ({
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
});

function initializeFirebase() {
  const firebaseConfig = getFirebaseConfig();
  if (!firebaseConfig.apiKey) {
    // This can happen if the environment variables are not loaded yet.
    // We will retry initialization later.
    console.warn("Firebase config not loaded, delaying initialization.");
    return;
  }
  
  if (!getApps().length) {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
    functions = getFunctions(app);

    if (typeof window !== "undefined") {
      messaging = getMessaging(app);
      enableMultiTabIndexedDbPersistence(db).catch((err) => {
        if (err.code === 'failed-precondition') {
          console.warn('Firestore persistence failed: Multiple tabs open');
        } else if (err.code === 'unimplemented') {
          console.warn('Firestore persistence failed: Browser does not support it.');
        }
      });
    }
  } else {
    app = getApp();
    auth = getAuth(app);
    db = getFirestore(app);
    functions = getFunctions(app);
    if (typeof window !== 'undefined') {
      messaging = getMessaging(app);
    }
  }
}

// We call this on module load, but it might fail if env vars are not ready
initializeFirebase();

// This allows us to re-initialize if the first attempt failed
function ensureFirebaseInitialized() {
  if (!app) {
    initializeFirebase();
  }
  if (!app) {
    throw new Error("Firebase could not be initialized. Please check your configuration.");
  }
}

function getAppInstance() {
  ensureFirebaseInitialized();
  return app;
}

function getAuthInstance() {
  ensureFirebaseInitialized();
  return auth;
}

function getDbInstance() {
  ensureFirebaseInitialized();
  return db;
}

function getFunctionsInstance() {
  ensureFirebaseInitialized();
  return functions;
}

function getMessagingInstance() {
  ensureFirebaseInitialized();
  return messaging;
}


export { 
  getAppInstance as app,
  getAuthInstance as auth,
  getDbInstance as db,
  getFunctionsInstance as functions,
  getMessagingInstance as messaging
};
