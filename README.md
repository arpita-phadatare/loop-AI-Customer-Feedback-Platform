# LOOP – AI Customer Feedback Intelligence Platform

## Overview

LOOP is an AI-powered customer feedback intelligence platform designed to help businesses analyze customer opinions, identify recurring issues, and gain actionable insights.

The platform uses Google Gemini AI to perform sentiment analysis, extract feedback themes, and generate meaningful insights through analytics dashboards.

## Tech Stack

- Next.js
- TypeScript
- Prisma ORM
- PostgreSQL (Neon)
- NextAuth
- JWT Authentication
- REST API Design
- Google Gemini AI

## Features

- Secure authentication using NextAuth and JWT
- Create and manage customer feedback
- AI-powered sentiment classification
- Automatic theme extraction from feedback
- Feedback analytics dashboard
- Sentiment trend visualization
- RESTful API architecture
- PostgreSQL database with Prisma ORM

## Architecture

Frontend
|
Next.js Application

Backend
|
Next.js API Routes

Database
|
Prisma ORM + PostgreSQL

AI Layer
|
Google Gemini API

## Installation

### 1. Clone the repository

```bash
git clone https://github.com/arpita-phadatare/loop-AI-Customer-Feedback-Platform.git
```

### 2. Go to the project directory

```bash
cd loop-AI-Customer-Feedback-Platform
```

### 3. Install dependencies

```bash
npm install
```

### 4. Create a `.env` file

Add the following environment variables:

```env
DATABASE_URL=your_database_url
AUTH_SECRET=your_auth_secret
GOOGLE_API_KEY=your_gemini_api_key
NEXTAUTH_URL=http://localhost:3000
```

### 5. Generate Prisma Client

```bash
npx prisma generate
```

### 6. Run the project

```bash
npm run dev
```

The application will start at:

```
http://localhost:3000
```
## API Endpoints

### Authentication

POST `/api/register`
- Create new user account

POST `/api/auth/signin`
- User login authentication

### Feedback

GET `/api/feedback`
- Fetch feedback records


POST `/api/feedback`
- Create new feedback


GET `/api/feedback/[id]`
- Get feedback details

### Dashboard Analytics

GET `/api/dashboard/overview`
- Feedback summary statistics


GET `/api/dashboard/themes`
- Popular feedback themes


GET `/api/dashboard/trends`
- Sentiment trend data

## Project Structure

app/
├── api/
│ ├── auth/
│ ├── feedback/
│ ├── dashboard/
│ └── register/
│ └── ai-test/

├── dashboard/
├── login/
└── register/

components/

lib/
├── prisma.ts
└── ai/
└── analyzeFeedback.ts

prisma/
├── schema.prisma
└── migrations/

public/

types/

## Future Improvements

- Voice feedback analysis
- Advanced AI generated reports
- Role based access control
- Production deployment
- Real-time analytics

## Notes

- Do not commit the `.env` file.
- Share environment variables securely.
- `/api/ai-test` is a development endpoint used for testing AI integration.

## Screenshots

(Add dashboard screenshots here)