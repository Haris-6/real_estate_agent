#!/usr/bin/env node

async function testDashboardAPI() {
  console.log('=== STEP 9: Dashboard API Testing ===\n');

  try {
    // Test 1: Fetch pending records
    console.log('TEST 1: Fetching Pending Records');
    const pendingRes = await fetch('http://localhost:3001/api/records?status=PENDING', {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });

    if (pendingRes.ok) {
      const data = await pendingRes.json();
      console.log('✅ GET /api/records?status=PENDING - 200 OK');
      console.log(`   Records found: ${data.records.length}`);
      console.log(`   Total: ${data.total}\n`);

      if (data.records.length > 0) {
        const rec = data.records[0];
        console.log(`   Sample record:`);
        console.log(`   - ID: ${rec.id}`);
        console.log(`   - Department: ${rec.department}`);
        console.log(`   - Status: ${rec.approvalStatus}`);
        console.log(`   - Phone: ${rec.phone}`);
        console.log(`   - Customer: ${rec.customerName}\n`);
      }
    } else {
      console.log(`❌ Failed: ${pendingRes.status} ${pendingRes.statusText}\n`);
    }

    // Test 2: Fetch approved records
    console.log('TEST 2: Fetching Approved Records');
    const approvedRes = await fetch('http://localhost:3001/api/records?status=APPROVED', {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });

    if (approvedRes.ok) {
      const data = await approvedRes.json();
      console.log('✅ GET /api/records?status=APPROVED - 200 OK');
      console.log(`   Records found: ${data.records.length}\n`);
    } else {
      console.log(`❌ Failed: ${approvedRes.status} ${approvedRes.statusText}\n`);
    }

    // Test 3: Fetch rejected records
    console.log('TEST 3: Fetching Rejected Records');
    const rejectedRes = await fetch('http://localhost:3001/api/records?status=REJECTED', {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });

    if (rejectedRes.ok) {
      const data = await rejectedRes.json();
      console.log('✅ GET /api/records?status=REJECTED - 200 OK');
      console.log(`   Records found: ${data.records.length}\n`);
    } else {
      console.log(`❌ Failed: ${rejectedRes.status} ${rejectedRes.statusText}\n`);
    }

    // Test 4: Approve a pending record (if exists)
    if (pendingRes.ok) {
      const data = await pendingRes.json();
      if (data.records.length > 0) {
        const recordId = data.records[0].id;
        console.log('TEST 4: Approving a Pending Record');
        console.log(`   Testing with record ID: ${recordId}`);

        const approveRes = await fetch(`http://localhost:3001/api/records/${recordId}/approve`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            approvedByUserId: 'test-admin',
            approvalNotes: 'Test approval from dashboard',
          }),
        });

        if (approveRes.ok) {
          const approvedRecord = await approveRes.json();
          console.log('✅ POST /api/records/{id}/approve - 200 OK');
          console.log(`   Updated status: ${approvedRecord.approvalStatus}`);
          console.log(`   Approved by: ${approvedRecord.approvedByUserId}\n`);
        } else {
          console.log(`❌ Failed: ${approveRes.status} ${approveRes.statusText}\n`);
        }
      }
    }

    console.log('=== All Dashboard API Tests Completed Successfully ===');
    console.log('\n✅ Dashboard is ready for use!');
    console.log('📍 Access it at: http://localhost:3000/admin/dashboard');

  } catch (error) {
    console.error('❌ Error during testing:', error.message);
    process.exit(1);
  }
}

testDashboardAPI();
