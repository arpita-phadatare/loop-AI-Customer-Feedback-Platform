# LOOP – AI Customer Feedback Intelligence Platform

An AI-powered platform that helps businesses collect, analyze, and understand customer feedback through sentiment analysis, theme detection, semantic search, and actionable insights.

## Overview

LOOP transforms customer feedback into meaningful business insights. It uses Google Gemini AI to analyze customer sentiment, generate summaries, identify recurring themes, and help teams understand customer concerns.

The platform provides a centralized dashboard for managing feedback, monitoring sentiment trends, exploring AI-generated insights, and generating Voice of Customer reports.

## Key Features

### Authentication & Workspace Management
- Secure user registration and login
- Password hashing with bcrypt
- Workspace creation and data isolation
- Role-Based Access Control (ADMIN, ANALYST, VIEWER)
- JWT-based session management

### Feedback Management
- Create and manage customer feedback
- Individual feedback details
- Search, filtering, and pagination
- Feedback status management
- CSV feedback import
- Simulated feedback generation

### AI-Powered Intelligence
- Google Gemini-powered sentiment analysis
- Sentiment scores and AI-generated summaries
- Automatic theme extraction
- Feature area identification
- AI-powered insights and recommended actions
- Semantic feedback retrieval using embeddings
- Ask LOOP for natural-language feedback queries

### Analytics & Reporting
- Interactive feedback dashboard
- Sentiment distribution charts
- Feedback volume trends
- Theme analytics and trend analysis
- AI Insights dashboard
- Voice of Customer reports
- PDF report export

### Notifications
- Feedback-related notifications
- Read and unread notification management

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | Next.js 15, React, TypeScript |
| Styling | Tailwind CSS |
| Backend | Next.js API Routes |
| Database | PostgreSQL (Neon) |
| ORM | Prisma |
| Authentication | NextAuth.js, JWT, bcrypt |
| AI | Google Gemini AI |
| Embeddings | Gemini Embedding API |
| Charts | Recharts |
| PDF Export | jsPDF |

## Project Architecture

- **Frontend:** Next.js and React
- **Backend:** Next.js API routes
- **Database:** PostgreSQL with Prisma ORM
- **Authentication:** NextAuth.js with JWT sessions
- **AI Processing:** Google Gemini API
- **Data Visualization:** Recharts
- **Semantic Search:** Gemini Embeddings

## Application Screenshots

### Dashboard
![Dashboard](public/screenshots/dashboard.png)

### Feedback Inbox
![Feedback Inbox](public/screenshots/inbox.png)

### AI Insights
![AI Insights](public/screenshots/ai-insights.png)

### Analytics
![Analytics](public/screenshots/analytics.png)

### Ask LOOP
![Ask LOOP](public/screenshots/ask-loop.png)

### Voice of Customer Reports
![Voice of Customer Reports](public/screenshots/reports.png)

## Getting Started

### Prerequisites

- Node.js
- npm
- PostgreSQL database (Neon or another PostgreSQL provider)
- Google Gemini API key

### 1. Clone the Repository

```bash
git clone https://github.com/arpita-phadatare/loop-AI-Customer-Feedback-Platform.git
```

### 2. Navigate to the Project

```bash
cd loop-AI-Customer-Feedback-Platform
```

### 3. Install Dependencies

```bash
npm ci
```

### 4. Configure Environment Variables

Create a `.env` file in the project root:

```env
DATABASE_URL=your_postgresql_database_url
AUTH_SECRET=your_auth_secret
AUTH_URL=http://localhost:3000
GEMINI_API_KEY=your_gemini_api_key
```

Replace the placeholder values with your own credentials.

**Important:** Never commit `.env` files, API keys, database credentials, or other secrets to GitHub.

### 5. Generate Prisma Client

```bash
npx prisma generate
```

Apply the database migrations:

```bash
npx prisma migrate deploy
```

### 6. Start the Development Server

```bash
npm run dev
```

Open the application:

http://localhost:3000

## Main API Endpoints

### Authentication
- `/api/register` – User registration
- `/api/auth/[...nextauth]` – Authentication handlers

### Feedback
- `/api/feedback` – Feedback creation and retrieval
- `/api/feedback/[id]` – Individual feedback operations
- `/api/feedback/csv` – CSV feedback import
- `/api/feedback/simulate` – Simulated feedback generation

### Dashboard & Analytics
- `/api/dashboard/overview` – Dashboard overview
- `/api/dashboard/themes` – Feedback theme analytics
- `/api/dashboard/trends` – Sentiment trends
- `/api/dashboard/ai-insights` – AI-powered insights
- `/api/dashboard/theme-trends` – Theme trends

### AI & Notifications
- `/api/ask` – Ask LOOP semantic question answering
- `/api/insights` – AI insights
- `/api/ai-test` – AI feedback analysis testing
- `/api/notifications` – Notification management

## Project Structure

```text
loop/
├── app/
│   ├── api/
│   │   ├── ai-test/
│   │   ├── ask/
│   │   ├── auth/
│   │   ├── dashboard/
│   │   │   ├── ai-insights/
│   │   │   ├── overview/
│   │   │   ├── theme-trends/
│   │   │   ├── themes/
│   │   │   └── trends/
│   │   ├── feedback/
│   │   │   ├── [id]/
│   │   │   ├── csv/
│   │   │   └── simulate/
│   │   ├── insights/
│   │   ├── notifications/
│   │   ├── register/
│   │   └── test/
│   ├── ask/
│   ├── dashboard/
│   │   ├── ai-insights/
│   │   ├── analytics/
│   │   ├── feedback/
│   │   ├── inbox/
│   │   │   └── [id]/
│   │   ├── reports/
│   │   ├── settings/
│   │   └── trends/
│   ├── login/
│   ├── register/
│   └── signup/
├── components/
│   ├── dashboard/
│   │   └── inbox/
│   └── feedback/
├── lib/
│   └── ai/
├── prisma/
│   ├── migrations/
│   └── schema.prisma
├── public/
│   └── screenshots/
├── auth.ts
├── prisma.config.ts
├── package.json
└── README.md
```

## Security

- Passwords are hashed using bcrypt.
- Sensitive credentials are managed through environment variables.
- Environment files are excluded from version control.
- Workspace-based data isolation protects customer data.
- Role-based permissions restrict protected operations.
- Authentication is managed through NextAuth.js and JWT sessions.

## Future Enhancements

- Real-time feedback ingestion
- Additional feedback collection channels
- Advanced reporting capabilities
- Production monitoring and optimization
- Further AI performance improvements

## Author

**Arpita Phadatare**

- GitHub: [arpita-phadatare](https://github.com/arpita-phadatare)
- LinkedIn: [Arpita Phadatare](https://linkedin.com/in/arpita-phadatare)

---

*LOOP – Turning Customer Feedback into Actionable Intelligence.*
