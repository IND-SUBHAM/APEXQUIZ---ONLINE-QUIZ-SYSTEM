# ApexQuiz — Online Quiz System (MERN)

A full-stack MERN (MongoDB, Express, React, Node.js) online quiz application with student/admin authentication, School & College institution support, password recovery, quiz creation/editing, score & marks calculation, mistake review, and attempt history.

## Requirements
- Node.js LTS and npm
- MongoDB Community Server running locally, or a MongoDB Atlas connection string
- MongoDB Compass is optional (GUI to inspect the database)

## 1. Configure backend
Open a terminal in `backend`:
```powershell
npm install
Copy-Item .env.example .env
```
Open `.env` and set `JWT_SECRET` to a long random secret. Keep `.env` private.

## 2. Seed sample quizzes
With MongoDB running:
```powershell
npm run seed
```
If you do not see a `seed` script, add `"seed": "node seed.js"` to the `scripts` object in `backend/package.json`. The included package.json already has the app scripts; you can run `node seed.js` directly instead.

## 3. Start backend
```powershell
npm run dev
```
It should say MongoDB connected and server running at http://localhost:5000.

## 4. Start frontend in a second terminal
```powershell
cd ../frontend
npm install
npm run dev
```
Open the local URL Vite prints (usually http://localhost:5173).

## How to use

### Student Flow
1. On the sign-in / create account screen, enter your details and select your **Institution Type** (`School` or `College`) along with your School/College name (pick from the list or choose **Other** to enter a custom name).
2. If you forget your password, click **Forgot password?** on the sign-in screen and verify your registered full name and email to reset it.
3. On the **Dashboard**, quizzes are filtered by default to match your chosen School/College (with filter buttons for **My School/College**, **All Quizzes**, **School**, and **College**).
4. Answer every question and submit to view your score, marks, and answer review.
5. Open **My Attempts** to see your saved score history, or **Profile** to view and update your account and institution details.

### Admin Flow
1. Sign in with the admin credentials below and choose the **Target Institution Level** (`Both`, `School`, or `College` — plus an optional specific School/College).
2. In the **Admin Portal**:
   - **Student Scores & Marks**: View all student attempts (including School/College), inspect wrong answers/mistakes, or delete attempt records.
   - **All Quizzes**: View, edit, or delete existing quizzes.
   - **Add New Quiz**: Create MCQ quizzes; new quizzes automatically inherit the Target Institution Level and optional School/College chosen at admin login.

## API routes

### Auth (`/api/auth`)
- `GET /api/auth/institutions` — Get known School and College names
- `POST /api/auth/register` — Register a student account with School/College details
- `POST /api/auth/login` — Sign in (students select School/College; admin selects Target Institution Level)
- `POST /api/auth/reset-password` — Reset a student password using registered name and email
- `GET /api/auth/me` — Get current user profile (requires Bearer token)
- `PUT /api/auth/profile` — Update user name and institution details (requires Bearer token)

### Quizzes (`/api/quizzes`)
- `GET /api/quizzes` — List quizzes with category and institution metadata
- `GET /api/quizzes/:id` — Get quiz questions for an attempt
- `GET /api/quizzes/:id/edit` — Get full quiz with answers for editing (requires Bearer token)
- `POST /api/quizzes` — Create a new quiz (requires Bearer token)
- `PUT /api/quizzes/:id` — Update an existing quiz (requires Bearer token)
- `DELETE /api/quizzes/:id` — Delete a quiz and its attempts (requires Bearer token)
- `POST /api/quizzes/:id/submit` — Submit quiz answers and record an attempt (requires Bearer token)

### Attempts (`/api/attempts`)
- `GET /api/attempts/mine` — Get current user's attempt history (requires Bearer token)
- `GET /api/attempts/all` — Get all student attempts with user/quiz details (requires Bearer token)
- `DELETE /api/attempts/:id` — Delete an attempt record (requires Bearer token)

Do not expose your `.env` file or commit secrets to source control.

Admin Login:
Email: [admin@apexquiz.com]
Password: [admin123]