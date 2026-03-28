# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Code Style

Use comments sparingly. Only comment complex code.

## Commands

# Initial setup
npm run setup          # Install deps, generate Prisma client, run migrations

# Development
npm run dev            # Start dev server with Turbopack (http://localhost:3000)

# Build & production
npm run build
npm start

# Testing
npm test               # Run all Vitest tests
npm test -- --run src/lib/__tests__/file-system.test.ts  # Run a single test file

# Database
npm run db:reset       # Reset and re-migrate the SQLite database
npx prisma studio      # Browse database via Prisma Studio
```

## Database Schema

The database schema is defined in `prisma/schema.prisma`. Reference it to understand the structure of data stored in the database.

## Environment

Copy `.env` and set `ANTHROPIC_API_KEY`. Without it, the app falls back to a mock provider that returns static component code.

## Architecture

UIGen is an AI-powered React component generator. Users describe UI in a chat; Claude generates code using tool calls; results render live in an iframe.

### Data flow

1. User sends a message via `ChatInterface` → POSTed to `/api/chat`
2. The API route streams a response using Vercel AI SDK's `streamText()` with two tools:
   - `str_replace_editor` — creates/edits files in the virtual filesystem
   - `file_manager` — deletes/renames files
3. Tool call results update `FileSystemContext` (in-memory virtual FS, no disk I/O)
4. `PreviewFrame` re-renders: Babel (standalone) transpiles JSX → JS in the browser, injects an import map, and runs the output in an `<iframe>`
5. Completed projects are serialized (messages + file tree) and saved to SQLite via Prisma

### Key abstractions

- **Virtual file system** (`src/lib/file-system.ts`): `VirtualFileSystem` class — in-memory tree, fully serializable to/from JSON for DB persistence.
- **FileSystemContext** (`src/lib/contexts/FileSystemContext.tsx`): React context wrapping the VFS; consumed by editor, preview, and API tool handlers.
- **ChatContext** (`src/lib/contexts/ChatContext.tsx`): wraps Vercel AI SDK's `useChat()`; passes the current file tree with every message so the AI always has full context.
- **JSX transformer** (`src/lib/transform/jsx-transformer.ts`): browser-side Babel pipeline that compiles virtual files for the preview iframe. Handles import resolution and entry-point detection (defaults to `App.jsx`).
- **AI provider** (`src/lib/provider.ts`): thin wrapper — returns `anthropic("claude-haiku-4-5")` when an API key exists, otherwise a mock provider.
- **Prompts** (`src/lib/prompts/generation.tsx`): system prompt sent to the AI on every chat request.

### Layout

`MainContent` uses `react-resizable-panels` to compose a 3-panel layout:

- Left (35 %): `ChatInterface`
- Right (65 %): toggle between `PreviewFrame` and `CodeEditor` + `FileTree`

### Auth

JWT-based (jose), 7-day tokens, bcrypt passwords, stored in an HttpOnly cookie. Anonymous users can generate components but cannot persist projects.

### Database

SQLite via Prisma. Schema has two models: `User` and `Project` (messages and file data stored as JSON blobs).

## Tech stack

- **Next.js 15** (App Router), **React 19**, **TypeScript**
- **Tailwind CSS v4**, **shadcn/ui** (new-york style, neutral palette)
- **Monaco Editor** for the code editor
- **Vercel AI SDK** + `@ai-sdk/anthropic` for streaming tool-use responses
- **Prisma 6** with SQLite
- **Vitest** + jsdom + `@testing-library/react` for tests
