# Compensation Intelligence — India Tech

A production-grade compensation intelligence platform inspired by [Levels.fyi](https://www.levels.fyi), built for the Indian tech market. Browse, filter, and compare salary data across companies using standardized engineering levels (L3–L7).

## Tech Stack

- **Frontend & API:** Next.js 14 (App Router) + TypeScript
- **Styling:** Tailwind CSS
- **Database:** PostgreSQL + Prisma ORM
- **Deploy:** Vercel (app) + Railway (PostgreSQL)

## Features

- **Salary ingestion API** with strict validation, company normalization, and duplicate detection
- **Filterable salary browser** with sortable columns (₹ LPA format)
- **Company pages** with median compensation and level distribution charts
- **Side-by-side comparison** of two salary packages
- **75+ seeded entries** across 21 Indian tech companies

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL database (local or Railway)

### Setup

1. **Clone and install dependencies:**

```bash
npm install
```

2. **Configure environment:**

```bash
cp .env.example .env
```

Edit `.env` and set your `DATABASE_URL`:

```
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE?schema=public"
```

3. **Push schema and seed data:**

```bash
npx prisma db push
npm run seed
```

4. **Run development server:**

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## API Routes

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/salaries/ingest` | Ingest a new salary entry |
| `GET` | `/api/salaries` | List salaries (filter: `company`, `role`, `level`, `location`) |
| `GET` | `/api/company/[company]` | Company stats + all salaries |
| `GET` | `/api/compare` | Compare two entries (`id1`, `id2`) |

### Ingest Example

```bash
curl -X POST http://localhost:3000/api/salaries/ingest \
  -H "Content-Type: application/json" \
  -d '{
    "company": "Google",
    "role": "Software Engineer",
    "level": "L4",
    "location": "Bangalore",
    "experience_years": 5,
    "base_salary": 28,
    "bonus": 5,
    "stock": 10
  }'
```

## Pages

| Route | Description |
|-------|-------------|
| `/` | Home — search, level filters, entry count |
| `/salaries` | Filterable salary table |
| `/company/[name]` | Company median, level chart, salaries |
| `/compare` | Side-by-side salary comparison |

## Deployment

### Railway (PostgreSQL)

1. Create a PostgreSQL service on Railway
2. Copy the `DATABASE_URL` connection string

### Vercel (Next.js)

1. Import the repository to Vercel
2. Add environment variable: `DATABASE_URL` (from Railway)
3. Deploy — `prisma generate` runs automatically via the build script

```json
"build": "prisma generate && next build"
```

After first deploy, run migrations and seed against production:

```bash
npx prisma db push
DATABASE_URL="your-production-url" npm run seed
```

## Project Structure

```
prisma/
  schema.prisma      # Database schema
  seed.ts            # 75+ realistic seed entries
app/
  layout.tsx         # Root layout + navbar
  page.tsx           # Home page
  salaries/          # Salary table page
  company/[name]/    # Company detail page
  compare/           # Comparison page
  api/               # REST API routes
components/
  Navbar.tsx
  SalaryTable.tsx
  CompareSelector.tsx
  LevelDistribution.tsx
lib/
  prisma.ts          # Prisma client singleton
  utils.ts           # Normalize, format, median helpers
  validation.ts      # Ingest payload validation
```

## Salary Ranges (Seed Data)

| Level | Base (₹ LPA) | Bonus | Stock |
|-------|-------------|-------|-------|
| L3 | 12–20 | 1–3 | 2–5 |
| L4 | 20–35 | 3–8 | 5–15 |
| L5 | 35–60 | 8–15 | 15–30 |
| L6 | 60–100 | 15–30 | 30–60 |
| L7 | 100–180 | 30–60 | 60–120 |

## Edge Cases Handled

- Missing bonus/stock → defaults to `0`
- Company name variations → normalized to lowercase
- Duplicate entries → rejected with `"Duplicate entry exists"`
- Invalid fields → field-level error messages
- Empty results → `"No salaries found"`
- Invalid compare IDs → `"Salary not found"`

## License

MIT
