// End-to-end verification script for Task #6: User Authentication & JWT

const BASE_URL = 'http://localhost:5000';

async function runTests() {
  const uniqueEmail = 'amar_' + Date.now() + '@example.com';
  const testPassword = 'password123';
  let savedToken = '';

  console.log('--- 1. Testing Health Check (GET /) ---');
  const healthRes = await fetch(BASE_URL + '/');
  const healthData = await healthRes.json();
  console.log('Status:', healthRes.status, 'Body:', healthData);

  console.log('\n--- 2. Testing Register (POST /api/auth/register) ---');
  const regRes = await fetch(BASE_URL + '/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Amar Patil',
      email: uniqueEmail,
      password: testPassword
    })
  });
  const regData = await regRes.json();
  console.log('Status:', regRes.status, 'Body:', regData);

  console.log('\n--- 3. Testing Duplicate Register (Expect 400) ---');
  const dupRes = await fetch(BASE_URL + '/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Amar Patil',
      email: uniqueEmail,
      password: testPassword
    })
  });
  const dupData = await dupRes.json();
  console.log('Status:', dupRes.status, 'Body:', dupData);

  console.log('\n--- 4. Testing Login (POST /api/auth/login) ---');
  const loginRes = await fetch(BASE_URL + '/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: uniqueEmail,
      password: testPassword
    })
  });
  const loginData = await loginRes.json();
  console.log('Status:', loginRes.status, 'Body:', loginData);
  if (loginData.token) {
    savedToken = loginData.token;
  }

  console.log('\n--- 5. Testing Wrong Password Login (Expect 401) ---');
  const badLoginRes = await fetch(BASE_URL + '/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: uniqueEmail,
      password: 'wrongpassword'
    })
  });
  const badLoginData = await badLoginRes.json();
  console.log('Status:', badLoginRes.status, 'Body:', badLoginData);

  console.log('\n--- 6. Testing /me WITHOUT Token (Expect 401) ---');
  const noAuthRes = await fetch(BASE_URL + '/api/auth/me');
  const noAuthData = await noAuthRes.json();
  console.log('Status:', noAuthRes.status, 'Body:', noAuthData);

  console.log('\n--- 7. Testing /me WITH Bearer Token (Expect 200) ---');
  const meRes = await fetch(BASE_URL + '/api/auth/me', {
    method: 'GET',
    headers: {
      Authorization: 'Bearer ' + savedToken
    }
  });
  const meData = await meRes.json();
  console.log('Status:', meRes.status, 'Body:', meData);
}

runTests().catch(function (error) {
  console.error('Test script failed:', error.message);
  process.exit(1);
});
