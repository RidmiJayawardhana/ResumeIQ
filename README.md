# ResumeIQ — AI-Powered Resume Analyzer

A premium, full-stack AI Resume Analyzer built with React + Vite, Node.js/Express, and MongoDB. Features ATS scoring, job role matching, skill analysis, and a stunning glassmorphism dashboard UI.

---

## Tech Stack

| Layer      | Technology                                      |
|------------|-------------------------------------------------|
| Frontend   | React 18, Vite, Tailwind CSS, Framer Motion     |
| UI         | Lucide React, Recharts, React Dropzone          |
| Backend    | Node.js, Express.js                             |
| Database   | MongoDB (Mongoose)                              |
| Auth       | JWT (jsonwebtoken + bcryptjs)                   |
| AI/Parsing | pdf-parse, custom NLP keyword engine            |

---

## Prerequisites

- Node.js v18+
- MongoDB running locally (default: `mongodb://localhost:27017`)
- npm or yarn

---

## Quick Start

### 1. Clone / Open in VS Code

```bash
cd resumeiq
```

### 2. Setup Backend

```bash
cd backend
cp .env.example .env
npm install
```

### 3. Setup Frontend

```bash
cd ../frontend
npm install
```

### 4. Seed Database

```bash
cd ../backend
npm run seed
```

This creates demo users and sample data. Credentials are printed to the console.

### 5. Run Backend

```bash
# In /backend
npm start
# or for development with auto-reload:
npm run dev
```

Backend runs on: http://localhost:5000

### 6. Run Frontend

```bash
# In /frontend
npm run dev
```

Frontend runs on: http://localhost:5173

---

## Demo Credentials

```
─────────────────────────────────────
Admin:   admin@resumeiq.com / Admin@12345
User 1:  user1@resumeiq.com / User@12345
User 2:  user2@resumeiq.com / User@12345
─────────────────────────────────────
```

These are also printed in the backend console on startup (development mode only).

---

## Environment Variables

Create `/backend/.env` from `.env.example`:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/resumeiq
JWT_SECRET=resumeiq_super_secret_jwt_key_2024
JWT_EXPIRES_IN=7d
NODE_ENV=development
UPLOAD_PATH=./uploads
MAX_FILE_SIZE=10485760
```

---

## Features

### Resume Upload
- Drag & drop PDF upload
- PDF-only validation with size limits
- Animated upload progress with AI processing steps

### AI Resume Analysis
- PDF text extraction via `pdf-parse`
- Custom NLP keyword engine for skill extraction
- ATS compatibility scoring
- Readability and structure analysis

### Job Role Matching
- 5 job roles: Software Engineer, Business Analyst, Data Analyst, UI/UX Designer, Project Manager
- Skill gap analysis with matching/missing skills
- Match percentage calculation

### Score Dashboard
- Overall, ATS, Skills, Experience, Formatting scores
- Animated circular progress rings
- Radar chart visualization
- Score distribution analytics

### AI Suggestions
- Personalized improvement recommendations
- Missing keyword identification
- ATS optimization tips

### History & Analytics
- Full resume history with search, filter, sort
- Pagination
- Dashboard analytics with charts
- Score trends, role distribution, skill frequency

### Authentication
- JWT-based auth
- Protected routes
- Register/Login with demo credentials

---

## Folder Structure

```
resumeiq/
├── backend/
│   ├── config/          # Database connection
│   ├── controllers/     # Route handlers
│   ├── middleware/      # Auth, upload
│   ├── models/          # Mongoose schemas
│   ├── routes/          # Express routers
│   ├── seed/            # Database seeder
│   ├── services/        # AI analysis, PDF parsing
│   ├── uploads/         # Uploaded PDFs
│   └── server.js
│
└── frontend/
    └── src/
        ├── components/  # Reusable UI components
        ├── context/     # Auth context
        ├── layouts/     # Dashboard layout
        ├── pages/       # Route pages
        └── App.jsx
```

---

## API Endpoints

| Method | Endpoint                    | Description            | Auth |
|--------|-----------------------------|------------------------|------|
| POST   | /api/auth/register          | Register user          | No   |
| POST   | /api/auth/login             | Login                  | No   |
| GET    | /api/auth/me                | Current user           | Yes  |
| POST   | /api/resumes/upload         | Upload & analyze       | Yes  |
| GET    | /api/resumes                | List user resumes      | Yes  |
| GET    | /api/resumes/:id            | Get resume detail      | Yes  |
| PUT    | /api/resumes/:id/analyze    | Re-analyze with role   | Yes  |
| DELETE | /api/resumes/:id            | Delete resume          | Yes  |
| GET    | /api/analytics/dashboard    | Dashboard analytics    | Yes  |
| PUT    | /api/users/profile          | Update profile         | Yes  |

---

## MongoDB Setup (Local)

### Install MongoDB Community Edition

**macOS (Homebrew):**
```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

**Ubuntu/Debian:**
```bash
sudo apt install mongodb
sudo systemctl start mongodb
```

**Windows:**
Download from https://www.mongodb.com/try/download/community

### Verify Connection
```bash
mongosh
# Should connect to mongodb://localhost:27017
```

---

## VS Code Setup Tips

1. Install extensions:
   - **ESLint** — code linting
   - **Tailwind CSS IntelliSense** — class autocomplete
   - **MongoDB for VS Code** — database viewer

2. Open two terminals:
   - Terminal 1: `cd backend && npm start`
   - Terminal 2: `cd frontend && npm run dev`

3. Open browser: http://localhost:5173

---

## Design System

- **Font:** Poppins (Google Fonts)
- **Theme:** Deep Navy + Sky Blue glassmorphism
- **Colors:** Navy 950/900/800, Sky 400, Blue 600, Cyan accents
- **Cards:** Glassmorphism with backdrop-blur and subtle borders
- **Animations:** Framer Motion page transitions + CSS keyframes
- **Charts:** Recharts (Bar, Pie, Radar, Area)

---

## License

MIT — Free to use and modify.
