# Real Estate Auto Valuation System

## Project Overview

自動不動産査定システム - Gmailから不動産物件紹介メールを取得し、AIで物件情報を抽出して、3つの査定方式を用いて物件価格を算出し、買付推奨価格を提示するシステムです。

## System Flow

```
Gmail
  ↓
不動産物件紹介メール取得
  ↓
AIで物件情報抽出
  ↓
収益還元法で査定
  ↓
取引事例比較法で査定
  ↓
原価法で査定
  ↓
3方式の総合査定
  ↓
買付推奨価格・買付上限価格算出
  ↓
返信メール生成
  ↓
Gmailの返信下書き保存
```

## Technology Stack

- **Framework**: Next.js 15
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Database**: MongoDB Atlas
- **APIs**: Gmail API, Google OAuth, OpenAI API
- **Testing**: Vitest, Playwright
- **Deployment**: Vercel

## Project Structure

```
real-estate-auto-valuation/
├── src/
│   ├── app/               # Next.js App Router
│   ├── components/        # React components
│   ├── lib/              # Utility functions
│   ├── api/              # API routes
│   └── types/            # TypeScript type definitions
├── public/               # Static files
├── tests/                # Test files
├── .env.local            # Environment variables (not committed)
├── CLAUDE.md             # This file
├── README.md             # User-facing documentation
├── package.json          # Dependencies
├── tsconfig.json         # TypeScript configuration
├── next.config.js        # Next.js configuration
├── tailwind.config.ts    # Tailwind CSS configuration
└── vitest.config.ts      # Vitest configuration
```

## Key Rules for Development

### Code Quality
- ESLint errors: **0 tolerance**
- TypeScript errors: **0 tolerance**
- No TODOs in production code
- No dummy implementations
- Proper error handling at system boundaries

### Security & Configuration
- Never hardcode API keys (use environment variables)
- Never commit .env files
- Use secure OAuth 2.0 for Gmail authentication
- Validate input at system boundaries

### Integration Requirements
- MongoDB Atlas compatible
- Vercel deployable
- Gmail: Save drafts only, never auto-send initially
- Use official OpenAI API only

### Valuation Logic
- Price calculations must be in TypeScript (never delegate to AI)
- Don't guess missing data - validate and request from user
- Three valuation methods required:
  1. Income Capitalization Approach (収益還元法)
  2. Comparable Sales Approach (取引事例比較法)
  3. Cost Approach (原価法)
- Combine results into comprehensive valuation report

### AI Usage
- Extract property information from emails using OpenAI API
- Do NOT use AI for price calculations
- Validate extracted data for completeness

## Environment Variables Required

```
OPENAI_API_KEY=xxx
GOOGLE_CLIENT_ID=xxx
GOOGLE_CLIENT_SECRET=xxx
GOOGLE_REDIRECT_URI=xxx
MONGODB_URI=xxx
NEXT_PUBLIC_APP_URL=xxx
```

## Development Workflow

Each issue implementation must include:
1. Implementation
2. Unit/Integration tests
3. ESLint check (0 errors)
4. TypeScript check (0 errors)
5. Build verification
6. Git diff review
7. Conventional Commit message

## Issue Priority Order

Issues will be created and implemented in order. Each issue should be atomic and completable independently.

## Important Notes

- This is a production-ready system - code quality is paramount
- All data flows must handle errors gracefully
- User input validation is essential for reliability
- Testing must cover happy path and error scenarios
- Performance considerations for large email processing
