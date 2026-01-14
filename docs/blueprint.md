# **App Name**: Make A Habbit

## Core Features:

- Firebase Authentication: Secure user authentication with email/password and Google Sign-In, including persistence and logout functionality.
- Task Management: CRUD operations for tasks: add, edit, delete. Tasks are saved to Firestore, fetched per user, and updated in real-time. Marking tasks complete updates Firestore.
- Habit Tracker: Daily habit check-in with Firestore-based streak calculation, missed-day detection, and streak persistence across app restarts.
- AI Productivity Engine: Rule-based AI in Firebase Cloud Functions analyzes task completion times, habit streaks, and missed tasks to generate suggestions and store them in Firestore. The suggestions are displayed in-app, serving as a tool to provide the user with insight.
- Notifications: Task reminders and daily summary notifications via Firebase Cloud Messaging, plus habit reminder notifications.
- Offline Support: Firestore offline persistence enabled for syncing data when the internet connection returns.
- UI/UX Enhancements: Material 3 design, bottom navigation, dark mode, mobile-optimized layouts, and smooth animations.

## Style Guidelines:

- Primary color: Soft lavender (#D0BFFF) for calmness and focus.
- Background color: Light gray (#F5F5F5) for a clean and unobtrusive backdrop.
- Accent color: Teal (#4DB6AC) to highlight important actions and notifications with a sense of freshness.
- Body font: 'PT Sans' (sans-serif) for readability and a modern touch. Headline font: 'Playfair' (serif) to introduce visual contrast
- Use simple, intuitive icons consistent with Material Design principles.
- Mobile-optimized layouts with clear information hierarchy and intuitive navigation using a bottom navigation bar.
- Subtle, smooth animations for transitions and user feedback, enhancing the overall user experience without being distracting.