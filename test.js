const BASE = process.env.API_BASE || 'http://localhost:3000';

async function request(method, path, body = null) {
  const opts = { method, headers: { 'Content-Type': 'application/json' } };
  if (body && (method === 'POST' || method === 'PUT')) opts.body = JSON.stringify(body);
  const res = await fetch(`${BASE}${path}`, opts);
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

async function run() {
  console.log('Testing Chitkara Qualifier API at', BASE);
  let passed = 0;
  let failed = 0;

  // Quick connectivity check
  try {
    await fetch(`${BASE}/health`, { method: 'GET' });
  } catch (e) {
    console.log('Cannot reach server. Start it with: npm start\n');
    process.exit(1);
  }

  // GET /health
  try {
    const { status, data } = await request('GET', '/health');
    if (status === 200 && data.is_success === true && data.official_email) {
      console.log('✓ GET /health');
      passed++;
    } else {
      console.log('✗ GET /health', status, data);
      failed++;
    }
  } catch (e) {
    console.log('✗ GET /health', e.message);
    failed++;
  }

  // POST /bfhl - fibonacci
  try {
    const { status, data } = await request('POST', '/bfhl', { fibonacci: 7 });
    const expected = [0, 1, 1, 2, 3, 5, 8];
    if (status === 200 && data.is_success && Array.isArray(data.data) && JSON.stringify(data.data) === JSON.stringify(expected)) {
      console.log('✓ POST /bfhl fibonacci');
      passed++;
    } else {
      console.log('✗ POST /bfhl fibonacci', status, data);
      failed++;
    }
  } catch (e) {
    console.log('✗ POST /bfhl fibonacci', e.message);
    failed++;
  }

  // POST /bfhl - prime
  try {
    const { status, data } = await request('POST', '/bfhl', { prime: [2, 4, 7, 9, 11] });
    const expected = [2, 7, 11];
    if (status === 200 && data.is_success && Array.isArray(data.data) && JSON.stringify(data.data) === JSON.stringify(expected)) {
      console.log('✓ POST /bfhl prime');
      passed++;
    } else {
      console.log('✗ POST /bfhl prime', status, data);
      failed++;
    }
  } catch (e) {
    console.log('✗ POST /bfhl prime', e.message);
    failed++;
  }

  // POST /bfhl - lcm
  try {
    const { status, data } = await request('POST', '/bfhl', { lcm: [12, 18, 24] });
    if (status === 200 && data.is_success && data.data === 72) {
      console.log('✓ POST /bfhl lcm');
      passed++;
    } else {
      console.log('✗ POST /bfhl lcm', status, data);
      failed++;
    }
  } catch (e) {
    console.log('✗ POST /bfhl lcm', e.message);
    failed++;
  }

  // POST /bfhl - hcf
  try {
    const { status, data } = await request('POST', '/bfhl', { hcf: [24, 36, 60] });
    if (status === 200 && data.is_success && data.data === 12) {
      console.log('✓ POST /bfhl hcf');
      passed++;
    } else {
      console.log('✗ POST /bfhl hcf', status, data);
      failed++;
    }
  } catch (e) {
    console.log('✗ POST /bfhl hcf', e.message);
    failed++;
  }

  // POST /bfhl - AI
  try {
    const { status, data } = await request('POST', '/bfhl', { AI: 'What is the capital city of Maharashtra?' });
    if (status === 200 && data.is_success && typeof data.data === 'string' && data.data.length > 0) {
      console.log('✓ POST /bfhl AI (got:', data.data + ')');
      passed++;
    } else if (status === 500 && data.error && data.error.includes('GEMINI')) {
      console.log('○ POST /bfhl AI skipped (no GEMINI_API_KEY)');
    } else {
      console.log('✗ POST /bfhl AI', status, data);
      failed++;
    }
  } catch (e) {
    console.log('○ POST /bfhl AI', e.message);
  }

  // 400 - multiple keys
  try {
    const { status, data } = await request('POST', '/bfhl', { fibonacci: 5, prime: [2, 3] });
    if (status === 400 && data.is_success === false && data.error) {
      console.log('✓ POST /bfhl validation (multiple keys)');
      passed++;
    } else {
      console.log('✗ POST /bfhl validation multiple keys', status, data);
      failed++;
    }
  } catch (e) {
    console.log('✗ POST /bfhl validation', e.message);
    failed++;
  }

  // 400 - no valid key
  try {
    const { status, data } = await request('POST', '/bfhl', { foo: 1 });
    if (status === 400 && data.is_success === false && data.error) {
      console.log('✓ POST /bfhl validation (invalid key)');
      passed++;
    } else {
      console.log('✗ POST /bfhl validation invalid key', status, data);
      failed++;
    }
  } catch (e) {
    console.log('✗ POST /bfhl validation', e.message);
    failed++;
  }

  // 404
  try {
    const { status, data } = await request('GET', '/notfound');
    if (status === 404 && data.is_success === false) {
      console.log('✓ 404 route');
      passed++;
    } else {
      console.log('✗ 404', status, data);
      failed++;
    }
  } catch (e) {
    console.log('✗ 404', e.message);
    failed++;
  }

  console.log('\n---');
  console.log('Passed:', passed, 'Failed:', failed);
  process.exit(failed > 0 ? 1 : 0);
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
