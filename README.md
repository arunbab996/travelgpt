# Voyager — Plan less. Travel better.

An AI travel operator built with Next.js 14, Tailwind CSS, and GPT-4o.

## Setup

### 1. Create your GitHub repository

Go to [github.com/new](https://github.com/new), name it `voyager` (or anything you like), leave it empty, and copy the remote URL.

### 2. Clone or initialise git

```bash
# If starting fresh in this folder:
git init
git add .
git commit -m "feat: initial Voyager scaffold"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git push -u origin main
```

### 3. Install dependencies

```bash
npm install
```

### 4. Set up environment variables

```bash
cp .env.local.example .env.local
```

Open `.env.local` and add your OpenAI API key:

```
OPENAI_API_KEY=sk-...your-key-here...
```

Get your key at [platform.openai.com/api-keys](https://platform.openai.com/api-keys).

### 5. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Project structure

```
voyager/
├── app/
│   ├── page.tsx              # Landing page
│   ├── plan/page.tsx         # Multi-step input flow
│   ├── itinerary/page.tsx    # Itinerary view + day adjustment
│   └── api/
│       ├── generate/route.ts # POST /api/generate — calls GPT-4o
│       └── adjust/route.ts   # POST /api/adjust — adjusts a single day
├── components/
│   ├── ui/Button.tsx
│   ├── plan/                 # All 6 input steps
│   └── itinerary/            # DayCard, TripOverview, AdjustButtons
└── lib/
    ├── types.ts              # All TypeScript types
    ├── prompts.ts            # GPT-4o prompt builders
    ├── openai.ts             # OpenAI client + callGPT4o helper
    └── utils.ts              # Date helpers, cn(), etc.
```

## Deploy to Vercel

```bash
npm i -g vercel
vercel
```

Add `OPENAI_API_KEY` to your Vercel project environment variables.

---

Built with [Next.js](https://nextjs.org), [Tailwind CSS](https://tailwindcss.com), and [OpenAI](https://openai.com).
