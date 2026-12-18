
# LOOP - AI Customer Feedback Intelligence Platform

## Overview

LOOP is an AI-powered Customer Feedback Intelligence Platform that helps businesses collect, analyze, and understand customer feedback.

It uses Google Gemini AI to perform sentiment analysis, generate feedback summaries, identify recurring themes, and provide actionable insights.

## Tech Stack

- Next.js 15
- TypeScript
- React
- Tailwind CSS
- Prisma ORM
- PostgreSQL (Neon)
- NextAuth.js
- JWT Authentication
- REST API Routes
- Google Gemini AI
- Recharts
- jsPDF

## Features

### 1. Authentication and Workspace Management

- Secure user signup and login
- Password hashing using bcrypt
- Workspace creation during registration
- Workspace-based data isolation
- Role-Based Access Control (ADMIN, ANALYST, VIEWER)

### 2. Feedback Management

- Create and manage customer feedback
- View individual feedback details
- Search, filter, and paginate feedback
- Update feedback status
- CSV feedback import
- Simulated feedback channel

### 3. AI-Powered Intelligence

- Gemini-powered sentiment classification
- Sentiment score and feedback summaries
- Automatic theme extraction
- Theme analytics and trend analysis
- AI Insights and recommended actions
- Semantic feedback retrieval using embeddings
- Ask LOOP - AI-powered feedback question answering

### 4. Dashboard and Reports

- Feedback overview dashboard
- Sentiment distribution charts
- Feedback volume trends
- Theme analytics
- AI Insights dashboard
- Voice of Customer reports
- PDF report export

## Architecture

- **Frontend:** Next.js and React
- **Backend:** Next.js API Routes
- **Database:** PostgreSQL with Prisma ORM
- **Authentication:** NextAuth.js
- **AI Layer:** Google Gemini API
- **Visualizations:** Recharts

## Installation

### 1. Clone the repository

```bash
git clone https://github.com/arpita-phadatare/loop-AI-Customer-Feedback-Platform.git
```

### 2. Navigate to the project

```bash
cd loop-AI-Customer-Feedback-Platform
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file in the project root and add your credentials:

```env
DATABASE_URL=your_neon_database_url
AUTH_SECRET=your_auth_secret
AUTH_URL=http://localhost:3000
GEMINI_API_KEY=your_gemini_api_key
```

**Note:** Replace the placeholder values with your own credentials. Never commit your `.env` file or API keys to GitHub.

### 5. Generate Prisma Client

```bash
npx prisma generate
```

### 6. Start the development server

```bash
npm run dev
```

Open the application in your browser:

http://localhost:3000

## Main API Endpoints

### Authentication

- `POST /api/register` - Register a new user and create a workspace
- `/api/auth/[...nextauth]` - NextAuth authentication handler

### Feedback

- `/api/feedback` - Feedback management
- `/api/feedback/[id]` - Individual feedback operations
- `/api/feedback/csv` - CSV feedback import
- `/api/feedback/simulate` - Simulated feedback

### Dashboard and AI

- `/api/dashboard/overview` - Dashboard overview
- `/api/dashboard/themes` - Feedback theme analytics
- `/api/dashboard/trends` - Sentiment trends
- `/api/dashboard/ai-insights` - AI-powered insights
- `/api/dashboard/theme-trends` - Theme trends
- `/api/ask` - Ask LOOP semantic question answering

## Project Structure

## Project Structure

```text
loop/
├── app/
│   ├── api/
│   │   ├── auth/
│   │   ├── feedback/
│   │   │   ├── [id]/
│   │   │   ├── csv/
│   │   │   └── simulate/
│   │   ├── dashboard/
│   │   │   ├── overview/
│   │   │   ├── themes/
│   │   │   ├── trends/
│   │   │   ├── ai-insights/
│   │   │   └── theme-trends/
│   │   ├── ask/
│   │   ├── insights/
│   │   └── notifications/
│   ├── dashboard/
│   │   ├── analytics/
│   │   ├── ai-insights/
│   │   ├── feedback/
│   │   ├── inbox/
│   │   ├── reports/
│   │   ├── settings/
│   │   └── trends/
│   ├── signup/
│   ├── login/
│   └── ask/
├── components/
│   ├── dashboard/
│   └── feedback/
├── lib/
│   └── ai/
│       ├── analyzeFeedback.ts
│       └── embeddings.ts
├── prisma/
│   ├── schema.prisma
│   └── seed.js
├── scripts/
├── types/
└── public/
```

## Security Notes

- Passwords are hashed using bcrypt.
- Sensitive credentials are stored in environment variables.
- Never commit `.env` files or API keys to GitHub.
- Workspace-based data isolation is implemented.
- Role-based permissions restrict protected operations.

## Future Improvements

- Real-time feedback ingestion
- Voice-based feedback collection
- Advanced reporting enhancements
- Production monitoring and optimization
- Further AI performance improvements

## Screenshots

Screenshots of the following application modules can be added here:

- Dashboard
- Feedback Inbox
- AI Insights
- Ask LOOP
- Voice of Customer Report

## Author

**Arpita Phadatare**

- GitHub: https://github.com/arpita-phadatare
- LinkedIn: https://linkedin.com/in/arpita-phadatare
