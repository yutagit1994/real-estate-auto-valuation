# Real Estate Auto Valuation System

自動不動産査定システム - Gmailから不動産物件紹介メールを自動取得し、AIで物件情報を抽出、複数の査定方式を用いて物件価格を算出し、買付推奨価格を提示するシステムです。

## Features

- **Gmail Integration**: Gmailから不動産物件紹介メールを自動取得
- **AI Information Extraction**: OpenAI APIを使用して物件情報を自動抽出
- **Three-Method Valuation**:
  - 収益還元法 (Income Capitalization Approach)
  - 取引事例比較法 (Comparable Sales Approach)
  - 原価法 (Cost Approach)
- **Comprehensive Analysis**: 3方式の結果を統合して総合査定
- **Price Recommendation**: 買付推奨価格と買付上限価格を算出
- **Draft Reply**: 査定結果の返信メールをGmail下書きに自動保存

## Tech Stack

- Next.js 15 + TypeScript
- Tailwind CSS
- MongoDB Atlas
- Gmail API & Google OAuth 2.0
- OpenAI API
- Vitest & Playwright
- Vercel (deployment)

## Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn
- MongoDB Atlas account
- Google Cloud project with Gmail API enabled
- OpenAI API key

### Installation

```bash
# Install dependencies
npm install

# Create environment file
cp .env.example .env.local

# Update .env.local with your credentials
```

### Development

```bash
# Start development server
npm run dev

# Run tests
npm test

# Run linter
npm run lint

# TypeScript check
npm run typecheck

# Build for production
npm run build
```

### Testing

```bash
# Unit and integration tests
npm test

# UI test mode
npm test:ui

# E2E tests
npm run test:e2e
```

## Environment Variables

Create a `.env.local` file with:

```
OPENAI_API_KEY=your_openai_api_key
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_REDIRECT_URI=http://localhost:3000/api/auth/callback
MONGODB_URI=your_mongodb_atlas_connection_string
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Project Structure

```
src/
├── app/              # Next.js App Router pages
├── api/              # API routes
├── components/       # React components
├── lib/             # Utility functions and helpers
└── types/           # TypeScript type definitions
```

## Development Guidelines

- All code must pass TypeScript strict mode
- ESLint errors: zero tolerance
- Code must be tested before commit
- Follow Conventional Commits for commit messages
- No hardcoded secrets or API keys

## Deployment

This project is configured for Vercel deployment.

```bash
# Deploy to Vercel
vercel deploy
```

Set environment variables in Vercel project settings.

## Security

- OAuth 2.0 for Gmail authentication
- No client-side exposure of API keys
- Server-side validation for all inputs
- Secure MongoDB connection via Vercel
- HTTPS only in production

## License

MIT
