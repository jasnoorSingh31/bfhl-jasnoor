/**
  Chitkara University Qualifier - REST API
  Endpoints: POST /bfhl (fibonacci, prime, lcm, hcf, AI), GET /health
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;
const OFFICIAL_EMAIL = process.env.OFFICIAL_EMAIL || 'jasnoor1942.be23@chitkara.edu.in';


const VALID_KEYS = ['fibonacci', 'prime', 'lcm', 'hcf', 'AI'];


function fibonacci(n) {
  if (n === 0) return [0];
  if (n === 1) return [0, 1];
  const arr = [0, 1];
  for (let i = 2; i <= n; i++) {
    arr.push(arr[i - 1] + arr[i - 2]);
  }
  return arr;
}


function isPrime(n) {
  if (n < 2) return false;
  if (n === 2) return true;
  if (n % 2 === 0) return false;
  const limit = Math.floor(Math.sqrt(n));
  for (let d = 3; d <= limit; d += 2) {
    if (n % d === 0) return false;
  }
  return true;
}


function getPrimes(arr) {
  return arr.filter((x) => isPrime(Number(x)));
}


function gcd(a, b) {
  a = Math.abs(a);
  b = Math.abs(b);
  if (b === 0) return a;
  return gcd(b, a % b);
}


function lcmTwo(a, b) {
  if (a === 0 || b === 0) return 0;
  return Math.abs(a * b) / gcd(a, b);
}


function lcmArray(arr) {
  if (arr.length === 0) return 0;
  return arr.reduce((acc, val) => lcmTwo(acc, Number(val)), arr[0]);
}


function hcfArray(arr) {
  if (arr.length === 0) return 0;
  return arr.reduce((acc, val) => gcd(acc, Number(val)), Math.abs(arr[0]));
}


async function geminiOneWord(question) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not set in environment');
  }
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
  const prompt = `Answer the following question with exactly ONE word only. No punctuation, no explanation. Question: ${question}`;
  const body = {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: {
      maxOutputTokens: 10,
      temperature: 0.1,
    },
  };
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const errText = await res.text();
    console.error('Gemini API error:', res.status, errText);
    throw new Error(`Gemini API failed: ${res.status}`);
  }
  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text || typeof text !== 'string') {
    throw new Error('Invalid response from Gemini API');
  }

  const word = text.trim().replace(/[.,!?;:]+$/g, '').split(/\s+/)[0] || text.trim();
  return word;
}


app.use(cors());
app.use(express.json());


function validateBfhlBody(req, res, next) {
  const body = req.body || {};
  const present = VALID_KEYS.filter((k) => body.hasOwnProperty(k));
  if (present.length === 0) {
    console.log('Validation failed: no valid key in body');
    return res.status(400).json({
      is_success: false,
      official_email: OFFICIAL_EMAIL,
      error: 'Request must contain exactly one of: fibonacci, prime, lcm, hcf, AI',
    });
  }
  if (present.length > 1) {
    console.log('Validation failed: multiple keys', present);
    return res.status(400).json({
      is_success: false,
      official_email: OFFICIAL_EMAIL,
      error: 'Request must contain exactly one key. Multiple keys provided.',
    });
  }
  req.bfhlKey = present[0];
  req.bfhlValue = body[present[0]];
  next();
}


function validateBfhlInput(req, res, next) {
  const key = req.bfhlKey;
  const value = req.bfhlValue;

  if (key === 'fibonacci') {
    const n = Number(value);
    if (!Number.isInteger(n) || n < 0) {
      return res.status(400).json({
        is_success: false,
        official_email: OFFICIAL_EMAIL,
        error: 'fibonacci must be a non-negative integer',
      });
    }
    req.bfhlValidated = { type: 'fibonacci', n };
    return next();
  }

  if (key === 'prime') {
    if (!Array.isArray(value)) {
      return res.status(400).json({
        is_success: false,
        official_email: OFFICIAL_EMAIL,
        error: 'prime must be an array of integers',
      });
    }
    const nums = value.map((x) => Number(x));
    if (nums.some((x) => !Number.isInteger(x))) {
      return res.status(400).json({
        is_success: false,
        official_email: OFFICIAL_EMAIL,
        error: 'prime must be an array of integers',
      });
    }
    req.bfhlValidated = { type: 'prime', arr: nums };
    return next();
  }

  if (key === 'lcm' || key === 'hcf') {
    if (!Array.isArray(value) || value.length === 0) {
      return res.status(400).json({
        is_success: false,
        official_email: OFFICIAL_EMAIL,
        error: `${key} must be a non-empty array of positive integers`,
      });
    }
    const nums = value.map((x) => Number(x));
    if (nums.some((x) => !Number.isInteger(x) || x <= 0)) {
      return res.status(400).json({
        is_success: false,
        official_email: OFFICIAL_EMAIL,
        error: `${key} must be a non-empty array of positive integers`,
      });
    }
    req.bfhlValidated = { type: key, arr: nums };
    return next();
  }

  if (key === 'AI') {
    if (typeof value !== 'string' || value.trim() === '') {
      return res.status(400).json({
        is_success: false,
        official_email: OFFICIAL_EMAIL,
        error: 'AI must be a non-empty string',
      });
    }
    req.bfhlValidated = { type: 'AI', question: value.trim() };
    return next();
  }

  next();
}


app.post('/bfhl', validateBfhlBody, validateBfhlInput, async (req, res) => {
  try {
    const { type } = req.bfhlValidated;
    let data;

    if (type === 'fibonacci') {
      data = fibonacci(req.bfhlValidated.n);
      console.log('fibonacci', req.bfhlValidated.n, '->', data);
    } else if (type === 'prime') {
      data = getPrimes(req.bfhlValidated.arr);
      console.log('prime', req.bfhlValidated.arr, '->', data);
    } else if (type === 'lcm') {
      data = lcmArray(req.bfhlValidated.arr);
      console.log('lcm', req.bfhlValidated.arr, '->', data);
    } else if (type === 'hcf') {
      data = hcfArray(req.bfhlValidated.arr);
      console.log('hcf', req.bfhlValidated.arr, '->', data);
    } else if (type === 'AI') {
      data = await geminiOneWord(req.bfhlValidated.question);
      console.log('AI question -> one word:', data);
    }

    res.status(200).json({
      is_success: true,
      official_email: OFFICIAL_EMAIL,
      data,
    });
  } catch (err) {
    console.error('POST /bfhl error:', err.message);
    res.status(500).json({
      is_success: false,
      official_email: OFFICIAL_EMAIL,
      error: err.message || 'Internal server error',
    });
  }
});


app.get('/health', (req, res) => {
  res.status(200).json({
    is_success: true,
    official_email: OFFICIAL_EMAIL,
  });
});


app.use((req, res) => {
  res.status(404).json({
    is_success: false,
    official_email: OFFICIAL_EMAIL,
    error: 'Route not found',
  });
});


app.use((err, req, res, next) => {
  console.error('Uncaught error:', err);
  res.status(500).json({
    is_success: false,
    official_email: OFFICIAL_EMAIL,
    error: err.message || 'Internal server error',
  });
});


if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Chitkara Qualifier API running on port ${PORT}`);
    console.log(`Health: GET http://localhost:${PORT}/health`);
    console.log(`BFHL:   POST http://localhost:${PORT}/bfhl`);
  });
}

module.exports = app;
