import { initializeApp, getApps, getApp, FirebaseApp } from "firebase/app";
import { getAuth, Auth } from "firebase/auth";
import { getFirestore, Firestore, enableMultiTabIndexedDbPersistence } from "firebase/firestore";
import { getFunctions, Functions } from "firebase/functions";
import { getMessaging, Messaging } from "firebase/messaging";

const firebaseConfig = {
  apiKey: "AIzaSyDc7QeGTvZzxMT64pVtBPRdvcHpFni7LmM",
  authDomain: "studio-334690883-87b88.firebaseapp.com",
  projectId: "studio-334690883-87b88",
  storageBucket: "studio-334690883-87b88.appspot.com",
  messagingSenderId: "47035981116",
  appId: "1:47035981116:web:cb79a9952ae69e30f89239",
};

let app: FirebaseApp;
let authInstance: Auth;
let dbInstance: Firestore;
let functionsInstance: Functions;
let messagingInstance: Messaging | null = null;

function initializeFirebase() {
    if (!getApps().length) {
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