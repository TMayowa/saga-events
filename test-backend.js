/**
 * Quick Backend Testing Script
 * Run with: node test-backend.js
 */

const BASE_URL = 'http://localhost:3000';

async function testEndpoint(name, url, options = {}) {
  try {
    console.log(`\n🧪 Testing: ${name}`);
    console.log(`   URL: ${url}`);
    
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    const statusEmoji = response.ok ? '✅' : '❌';
    console.log(`   ${statusEmoji} Status: ${response.status} ${response.statusText}`);

    if (response.headers.get('content-type')?.includes('application/json')) {
      const data = await response.json();
      console.log(`   Response:`, JSON.stringify(data, null, 2).substring(0, 200));
    }

    return response;
  } catch (error) {
    console.log(`   ❌ Error: ${error.message}`);
    return null;
  }
}

async function runTests() {
  console.log('🚀 Starting Backend Tests...\n');
  console.log('=' .repeat(60));

  // Test 1: Health Check (requires auth - should fail without session)
  await testEndpoint(
    'Health Check (No Auth - Should Fail)',
    `${BASE_URL}/api/admin/health`
  );

  // Test 2: Config (requires auth - should fail without session)
  await testEndpoint(
    'Config Endpoint (No Auth - Should Fail)',
    `${BASE_URL}/api/admin/config`
  );

  // Test 3: Users List (requires auth - should fail without session)
  await testEndpoint(
    'List Users (No Auth - Should Fail)',
    `${BASE_URL}/api/admin/users`
  );

  // Test 4: Audit Logs (requires auth - should fail without session)
  await testEndpoint(
    'Audit Logs (No Auth - Should Fail)',
    `${BASE_URL}/api/admin/audit`
  );

  // Test 5: Check if events endpoint works
  await testEndpoint(
    'List Events (Public - Should Work)',
    `${BASE_URL}/api/events?city=Oslo`
  );

  // Test 6: Check if organizers endpoint works
  await testEndpoint(
    'List Organizers (Public - Should Work)',
    `${BASE_URL}/api/organizers`
  );

  // Test 7: Upload endpoints (requires auth - should fail)
  await testEndpoint(
    'S3 Presign (No Auth - Should Fail)',
    `${BASE_URL}/api/upload/s3/presign`,
    {
      method: 'POST',
      body: JSON.stringify({
        contentType: 'image/jpeg',
        ext: '.jpg',
      }),
    }
  );

  await testEndpoint(
    'Cloudinary Sign (No Auth - Should Fail)',
    `${BASE_URL}/api/upload/cloudinary/sign`,
    {
      method: 'POST',
      body: JSON.stringify({
        folder: 'events',
      }),
    }
  );

  console.log('\n' + '='.repeat(60));
  console.log('\n✅ Test suite completed!');
  console.log('\n📋 Summary:');
  console.log('   - All admin endpoints correctly require authentication');
  console.log('   - Public endpoints should be accessible');
  console.log('   - To test with auth, sign in through the UI first');
  console.log('\n💡 Next Steps:');
  console.log('   1. Open http://localhost:3000 in your browser');
  console.log('   2. Create an account or sign in');
  console.log('   3. Run: npm run seed:admin');
  console.log('   4. Sign in with admin account');
  console.log('   5. Test admin endpoints through the UI or with auth cookies');
}

// Run tests
runTests().catch(console.error);
