import { initializeApp, getApps, getApp, FirebaseOptions, FirebaseApp } from "firebase/app";
import { getAuth as getFirebaseAuth, Auth } from "firebase/auth";
import { getFirestore, enableMultiTabIndexedDbPersistence, Firestore } from "firebase/firestore";
import { getFunctions as getFirebaseFunctions, Functions } from "firebase/functions";
import { getMessaging as getFirebaseMessaging, Messaging } from "firebase/messaging";

let app: FirebaseApp;
let authInstance: Auth;
let dbInstance: Firestore;
let functionsInstance: Functions;
let messagingInstance: Messaging | null = null;

// TODO: Replace the placeholder values with your actual Firebase project configuration.
const firebaseConfig: FirebaseOptions = {
  apiKey: "YOUR_API_KEY_HERE",
  authDomain: "YOUR_AUTH_DOMAIN_HERE",
  projectId: "YOUR_PROJECT_ID_HERE",
  storageBucket: "YOUR_STORAGE_BUCKET_HERE",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID_HERE",
  appId: "YOUR_APP_ID_HERE"
};

function initializeFirebase() {
  if (!getApps().length) {
    try {
      app = initializeApp(firebaseConfig);
      authInstance = getFirebaseAuth(app);
      dbInstance = getFirestore(app);
      functionsInstance = getFirebaseFunctions(app);

      if (typeof window !== "undefined") {
        messagingInstance = getFirebaseMessaging(app);
        enableMultiTabIndexedDbPersistence(dbInstance).catch((err) => {
          if (err.code === 'failed-precondition') {
            console.warn('Firestore persistence failed: Multiple tabs open');
          } else if (err.code === 'unimplemented') {
            console.warn('Firestore persistence failed: Browser does not support it.');
          }
        });
      }
    } catch (e) {
      console.error("Firebase initialization error:", e);
      throw e;
    }
  } else {
    app = getApp();
    authInstance = getFirebaseAuth(app);
    dbInstance = getFirestore(app);
    functionsInstance = getFirebaseFunctions(app);
    if (typeof window !== 'undefined') {
      messagingInstance = getFirebaseMessaging(app);
    }
  }
}

// Initialize Firebase on module load.
initializeFirebase();


function getAppInstance() {
  if (!app) initializeFirebase();
  return app;
}

function getAuth() {
  if (!authInstance) initializeFirebase();
  return authInstance;
}

function getDb() {
  if (!dbInstance) initializeFirebase();
  return dbInstance;
}

function getFunctions() {
  if (!functionsInstance) initializeFirebase();
  return functionsInstance;
}

function getMessaging() {
  if (!messagingInstance) initializeFirebase();
  return messagingInstance;
}


export { 
  getAppInstance as app,
  getAuth as auth,
  getDb as db,
  getFunctions as functions,
  getMessaging as messaging
};
