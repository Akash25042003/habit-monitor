# Habitly

A responsive habit monitoring dashboard built with React, Vite, Tailwind CSS, Recharts, Lucide React, React Router, Firebase Authentication, and Realtime Database.

## Getting started

1. Copy `.env.example` to `.env.local` and fill in your Firebase web app configuration. Restart Vite after changing environment variables.
2. In Firebase Console, enable **Authentication → Email/Password** and create a **Realtime Database**.
3. Apply the rules in `database.rules.json` to your Realtime Database. They restrict each signed-in user to their own `users/{uid}` path.
4. Install and start the app:

   ```sh
   npm install
   npm run dev
   ```

Run `npm run lint` for ESLint and `npm run build` for a production build.

## Authentication and data

- Create account and sign in use Firebase email/password authentication.
- Forgot password sends a Firebase password-reset email.
- Each account's habits are stored at `users/{uid}/habitData` and initialized with sample habits on first use.
- Firebase Realtime Database listeners keep dashboard data current across signed-in sessions.
- Firebase Realtime Database transactions keep concurrent updates from overwriting one another.
- The previous local-storage dataset is not copied into a newly signed-in account. This avoids exposing data from a different person who may have used the same browser.
- Firebase web configuration is client-visible by design. Restrict the API key to the required APIs and domains in Google Cloud Console; never put service-account credentials in the frontend.

## App structure

- `src/components/layout/` — responsive app shell and navigation.
- `src/components/auth/` — protected routes and reusable auth layout.
- `src/components/charts/` — reusable Recharts visualizations and the consistency heatmap.
- `src/components/habits/` — habit creation and editing UI.
- `src/components/shared/` — reusable cards, panels, and status controls.
- `src/pages/` — dashboard and account routes.
- `src/domain/` — date utilities and pure dashboard/report calculations.
- `src/data/` — deterministic sample habits and completion history.
- `src/services/` — Firebase initialization and Realtime Database repository.
- `src/hooks/` — shared authentication and habit state.
