#!/usr/bin/env node

async function testFullFlow() {
  console.log('=== TESTING FULL MESSAGE FLOW ===\n');

  try {
    // Step 1: Send a text message
    console.log('STEP 1: Sending text message to backend...');
    const sendResponse = await fetch('http://localhost:3001/api/inbox/text', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: 'I want to buy a plot in Block A',
        senderPhone: '0321-1111111',
        senderName: 'Ahmed Hassan',
      }),
    });

    console.log(`Response Status: ${sendResponse.status}`);
    const sendData = await sendResponse.json();
    console.log('Response Data:', JSON.stringify(sendData, null, 2));

    if (!sendResponse.ok) {
      console.error('❌ Failed to send message');
      return;
    }

    console.log('✅ Message sent successfully\n');

    if (sendData.recordId) {
      console.log('✅ Record ID found:', sendData.recordId);
    } else {
      console.log('❌ NO RECORD ID - Agent likely failed silently');
    }

    // Step 2: Wait a bit
    console.log('\nWaiting 2 seconds for database to settle...\n');
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Step 3: Check pending records
    console.log('STEP 2: Checking pending records on dashboard...');
    const recordsResponse = await fetch('http://localhost:3001/api/records?status=PENDING', {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });

    console.log(`Response Status: ${recordsResponse.status}`);
    const recordsData = await recordsResponse.json();
    console.log('Records Count:', recordsData.records?.length || 0);

    if (recordsData.records && recordsData.records.length > 0) {
      console.log('✅ Found pending records:', recordsData.records.length);
      console.log('First record:', JSON.stringify(recordsData.records[0], null, 2));
    } else {
      console.log('❌ NO PENDING RECORDS FOUND');
    }

  } catch (error) {
    console.error('❌ Error during testing:', error.message);
  }
}

testFullFlow();
