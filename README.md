# Site Diff Checker

A web application that monitors websites and detects changes by comparing page content over time.

## Tech Stack

- Next.js (App Router)
- TypeScript
- Tailwind CSS
- shadcn/ui
- Drizzle ORM
- Neon PostgreSQL
- OpenRouter
- Bun

## Prerequisites

- Node.js (or Bun runtime)
- Neon PostgreSQL database
- OpenRouter API key

## Setup

1. Install dependencies:
   ```bash
   bun install
   ```

2. Set up environment variables:
   ```bash
   cp .env.example .env
   ```
   Edit `.env` and fill in your values.

3. Set up the database:
   ```bash
   bun run db:update
   ```

4. Start the development server:
   ```bash
   bun run dev
   ```

## What's done

- URL monitoring and storage
- Automated content fetching and comparison
- Visual diff rendering with side-by-side view
- Database schema for URLs and change history
- Real-time status updates
- Responsive UI with modern components
- API routes for URL management and diff generation

## What's not done / Known limitations

- Paywalled URLs may not fetch content properly
- Very large page diffs can impact performance
- No authentication system (open to anyone)
- Limited error handling for network timeouts
- No scheduling/automation for periodic checks
- JavaScript-heavy sites may not render completely in snapshots
