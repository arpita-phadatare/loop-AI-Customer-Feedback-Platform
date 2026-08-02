# LOOP – AI Customer Feedback Intelligence Platform

AI-powered customer feedback analysis platform built with Next.js, Prisma, PostgreSQL, NextAuth, and Google Gemini AI.

## Tech Stack

- Next.js
- TypeScript
- Prisma ORM
- PostgreSQL (Neon)
- NextAuth
- Google Gemini AI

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

## Features

- User Authentication (NextAuth)
- Customer Feedback Management
- AI Sentiment Analysis
- Theme Detection
- Dashboard Analytics
- REST APIs
- Prisma + PostgreSQL Integration

## Project Structure

```
app/
components/
lib/
prisma/
public/
types/
```

## Notes

- Do not commit the `.env` file.
- Share environment variables securely.