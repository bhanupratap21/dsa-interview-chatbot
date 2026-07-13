# DSA Interview Chatbot

A React-based coding interview assistant powered by **Google Gemini**. Ask DSA, algorithms, system design, and software development questions — answers follow a structured interview-prep format.

## Features

- Structured DSA interview responses (brute force → optimal, dry runs, complexity tables)
- Streaming responses via Gemini API
- Markdown rendering for code blocks and tables
- Dark theme UI optimized for reading code
- Multi-language support (Java default for DSA, JavaScript for web)

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure Gemini API key

1. Get a free API key from [Google AI Studio](https://aistudio.google.com/apikey)
2. Copy `.env.example` to `.env`:

```bash
copy .env.example .env
```

3. Add your key to `.env`:

```
VITE_GEMINI_API_KEY=your_actual_api_key_here
```

### 3. Run the app

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## Build for production

```bash
npm run build
npm run preview
```

## Security note

The API key is loaded client-side via `VITE_GEMINI_API_KEY`. For production, use a backend proxy to keep your key secret.

## Tech stack

- React 18 + Vite
- Google Generative AI SDK (`@google/generative-ai`)
- react-markdown + remark-gfm

## Example questions

- "Explain two sum problem in Java"
- "What is the time complexity of merge sort?"
- "Review my bubble sort implementation"
- "Difference between BFS and DFS with code"



click on link to see project https://dsa-interview-chatbot-bhanu.vercel.app/
