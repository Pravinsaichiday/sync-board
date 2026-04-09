# 🖊️ SyncBoard

> A collaborative digital whiteboard for brainstorming, planning, and visual teamwork — in real time.

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)

🔗 **Live:** [sync-board-six.vercel.app](https://sync-board-six.vercel.app)

---

## Overview

SyncBoard is a web-based collaborative whiteboard where teams can draw, organize ideas, and plan together on a shared infinite canvas. Built with React and Supabase, it syncs board state in real time so every collaborator sees changes as they happen.

---

## Features

| Feature | Description |
|---|---|
| 🎨 Infinite Canvas | Unrestricted drawing space for diagrams, wireframes, and idea maps |
| 🤝 Real-Time Collaboration | Changes sync live across all connected users via Supabase Realtime |
| 🖱️ Drag and Drop | Rearrange elements on the board using dnd-kit |
| ✨ Smooth Animations | Fluid UI transitions powered by Framer Motion |
| 🔐 Auth + Data Isolation | Supabase auth with row-level security per user/board |
| 🌗 Theme Support | Light and dark mode via next-themes |
| 📱 Responsive UI | Works across screen sizes with a clean shadcn/ui component base |

---

## Tech Stack

```
Frontend     → React 18 + TypeScript
Build Tool   → Vite
Styling      → Tailwind CSS + shadcn/ui (Radix UI)
Animations   → Framer Motion
Drag & Drop  → dnd-kit
Data Fetching→ TanStack React Query
Backend      → Supabase (PostgreSQL + Auth + Realtime)
Routing      → React Router v6
Validation   → Zod + React Hook Form
Testing      → Vitest + Testing Library
Deployment   → Vercel
```

---

## Project Structure

```
src/
├── components/       # UI components (shadcn/ui + custom whiteboard elements)
├── pages/            # Route-level views (board, home, auth)
├── hooks/            # Custom React hooks
├── lib/              # Supabase client, utility functions
supabase/
└── migrations/       # PostgreSQL schema (PLpgSQL)
```

## Team

| Name | Roll Number |
|---|---|
| C Pravin Sai | 2420030777 |
| G Likith | 2420030056 |
| J Hemanth | 2420039805 |
| K Karthik | 2420030343 |

**Faculty Guide**: Dr. B. Dwarakanath, Assistant Professor

---
