# Chitkara University Qualifier API

REST API for the Chitkara University Qualifier with endpoints for Fibonacci, Prime filter, LCM, HCF, and Google Gemini AI (one-word answers).

## Tech Stack

- **Node.js** with **Express**
- **Google Gemini AI** (REST: `generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent`)
- **CORS** enabled
- **dotenv** for environment variables

## Setup

1. **Clone and install**

   ```bash
   cd chitkara-qualifier-api
   npm install
   ```

2. **Environment variables**

   Copy the example env file and edit:

   ```bash
   cp .env.example .env
   ```

   In `.env` set:

   - `OFFICIAL_EMAIL` – Your Chitkara email (e.g. `your.email@chitkara.edu.in`)
   - `GEMINI_API_KEY` – Your Gemini API key ([Get API key](https://makersuite.google.com/app/apikey))
   - `PORT` – Optional (default: 3000)

3. **Run**

   ```bash
   npm start
   ```

   Server runs at `http://localhost:3000` (or your `PORT`).

## API Endpoints

### GET /health

Health check.

**Response (200):**

```json
{
  "is_success": true,
  "official_email": "your.email@chitkara.edu.in"
}
```

---

### POST /bfhl

Main processing endpoint. Request body must contain **exactly one** of: `fibonacci`, `prime`, `lcm`, `hcf`, `AI`.

**Success response (200):**

```json
{
  "is_success": true,
  "official_email": "your.email@chitkara.edu.in",
  "data": "<result>"
}
```

**Error response (4xx/5xx):**

```json
{
  "is_success": false,
  "official_email": "your.email@chitkara.edu.in",
  "error": "Error message"
}
```

#### 1. Fibonacci

- **Key:** `fibonacci`
- **Input:** Non-negative integer `n`
- **Output:** Array of first `n+1` Fibonacci numbers `[0, 1, 1, 2, 3, ...]`

**Example:**

```bash
curl -X POST http://localhost:3000/bfhl -H "Content-Type: application/json" -d '{"fibonacci": 7}'
# → {"is_success":true,"official_email":"...","data":[0,1,1,2,3,5,8]}
```

#### 2. Prime filter

- **Key:** `prime`
- **Input:** Array of integers
- **Output:** Array of primes only

**Example:**

```bash
curl -X POST http://localhost:3000/bfhl -H "Content-Type: application/json" -d '{"prime":[2,4,7,9,11]}'
# → {"is_success":true,"official_email":"...","data":[2,7,11]}
```

#### 3. LCM

- **Key:** `lcm`
- **Input:** Non-empty array of positive integers
- **Output:** LCM as a single number

**Example:**

```bash
curl -X POST http://localhost:3000/bfhl -H "Content-Type: application/json" -d '{"lcm":[12,18,24]}'
# → {"is_success":true,"official_email":"...","data":72}
```

#### 4. HCF / GCD

- **Key:** `hcf`
- **Input:** Non-empty array of positive integers
- **Output:** HCF/GCD as a single number

**Example:**

```bash
curl -X POST http://localhost:3000/bfhl -H "Content-Type: application/json" -d '{"hcf":[24,36,60]}'
# → {"is_success":true,"official_email":"...","data":12}
```

#### 5. AI (Gemini one-word answer)

- **Key:** `AI`
- **Input:** Non-empty string (question)
- **Output:** Single word answer from Gemini

**Example:**

```bash
curl -X POST http://localhost:3000/bfhl -H "Content-Type: application/json" -d '{"AI":"What is the capital city of Maharashtra?"}'
# → {"is_success":true,"official_email":"...","data":"Mumbai"}
```

## Validation rules

- Body must have **exactly one** of: `fibonacci`, `prime`, `lcm`, `hcf`, `AI`.
- **fibonacci:** non-negative integer.
- **prime:** array of integers.
- **lcm / hcf:** non-empty array of positive integers.
- **AI:** non-empty string.

Violations return **400** with `is_success: false` and an `error` message.

## HTTP status codes

- **200** – Success
- **400** – Bad Request (validation)
- **404** – Route not found
- **500** – Internal server error

## Testing

Run the test script (expects server at `http://localhost:3000`):

```bash
npm run test
```

Or start the server in one terminal and run `node test.js` in another.

## Deployment (Vercel)

- Project includes `vercel.json` for serverless deployment.
- Set `OFFICIAL_EMAIL` and `GEMINI_API_KEY` in Vercel project environment variables.

## File structure

```
chitkara-qualifier-api/
├── server.js       # Main API and logic
├── package.json
├── .env.example
├── .gitignore
├── README.md
├── vercel.json     # Vercel config
└── test.js         # Simple endpoint tests
```
