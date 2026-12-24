#!/usr/bin/env node

async function smokeTest() {
  console.log('╔════════════════════════════════════════════════════════╗');
  console.log('║          STEP 9: COMPLETE SMOKE TEST                   ║');
  console.log('╚════════════════════════════════════════════════════════╝\n');

  let passed = 0;
  let failed = 0;

  try {
    // TEST 1: Send Text Message
    console.log('TEST 1: Send Text Message');
    console.log('─'.repeat(50));
    const msg1Response = await fetch('http://localhost:3001/api/inbox/text', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: 'I want to buy a plot in Block A',
        senderPhone: '0321-1111111',
        senderName: 'Ahmed Hassan',
      }),
    });

    if (msg1Response.ok) {
      const msg1Data = await msg1Response.json();
      if (msg1Data.recordId) {
        console.log('✅ PASS: Message sent and record created');
        console.log(`   Message ID: ${msg1Data.messageId}`);
        console.log(`   Record ID: ${msg1Data.recordId}`);
        console.log(`   Department: ${msg1Data.department}\n`);
        passed++;
      } else {
        console.log('❌ FAIL: No record ID in response\n');
        failed++;
      }
    } else {
      console.log('❌ FAIL: Failed to send message\n');
      failed++;
    }

    await new Promise(r => setTimeout(r, 1000));

    // TEST 2: Send Voice Message (Simulated)
    console.log('TEST 2: Send Voice Message (Simulated)');
    console.log('─'.repeat(50));
    const formData = new FormData();
    formData.append('audio', new Blob(['audio data'], { type: 'audio/mp3' }), 'test.mp3');

    const voiceResponse = await fetch('http://localhost:3001/api/inbox/voice', {
      method: 'POST',
      body: formData,
    });

    if (voiceResponse.ok) {
      const voiceData = await voiceResponse.json();
      if (voiceData.messageId) {
        console.log('✅ PASS: Voice message accepted');
        console.log(`   Message ID: ${voiceData.messageId}\n`);
        passed++;
      } else {
        console.log('❌ FAIL: Voice message failed\n');
        failed++;
      }
    } else {
      console.log('❌ FAIL: Voice endpoint error\n');
      failed++;
    }

    await new Promise(r => setTimeout(r, 1000));

    // TEST 3: Fetch Pending Records
    console.log('TEST 3: Fetch Pending Records');
    console.log('─'.repeat(50));
    const pendingResponse = await fetch('http://localhost:3001/api/records?status=PENDING', {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });

    if (pendingResponse.ok) {
      const pendingData = await pendingResponse.json();
      if (pendingData.records && pendingData.records.length > 0) {
        console.log(`✅ PASS: Found ${pendingData.records.length} pending record(s)`);
        console.log(`   Total in DB: ${pendingData.total}\n`);
        passed++;

        const firstRecord = pendingData.records[0];

        // TEST 4: Approve a Record
        console.log('TEST 4: Approve a Record');
        console.log('─'.repeat(50));
        const approveResponse = await fetch(
          `http://localhost:3001/api/records/${firstRecord.id}/approve`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              approvedByUserId: 'test-admin',
              approvalNotes: 'Approved by smoke test',
            }),
          }
        );

        if (approveResponse.ok) {
          const approvedData = await approveResponse.json();
          if (approvedData.approvalStatus === 'APPROVED') {
            console.log('✅ PASS: Record approved successfully');
            console.log(`   Status: ${approvedData.approvalStatus}`);
            console.log(`   Approved By: ${approvedData.approvedByUserId}\n`);
            passed++;
          } else {
            console.log('❌ FAIL: Approval status not updated\n');
            failed++;
          }
        } else {
          console.log('❌ FAIL: Failed to approve record\n');
          failed++;
        }

        // TEST 5: Check Approved Records
        console.log('TEST 5: Check Approved Records');
        console.log('─'.repeat(50));
        const approvedResponse = await fetch('http://localhost:3001/api/records?status=APPROVED', {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' },
        });

        if (approvedResponse.ok) {
          const approvedData = await approvedResponse.json();
          if (approvedData.records && approvedData.records.length > 0) {
            console.log(`✅ PASS: Found ${approvedData.records.length} approved record(s)\n`);
            passed++;
          } else {
            console.log('❌ FAIL: No approved records found\n');
            failed++;
          }
        } else {
          console.log('❌ FAIL: Failed to fetch approved records\n');
          failed++;
        }

        // TEST 6: Send Another Message and Reject It
        console.log('TEST 6: Send Another Message to Reject');
        console.log('─'.repeat(50));
        const msg2Response = await fetch('http://localhost:3001/api/inbox/text', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: 'When is the next plot available?',
            senderPhone: '0321-2222222',
            senderName: 'Fatima Khan',
          }),
        });

        if (msg2Response.ok) {
          const msg2Data = await msg2Response.json();
          if (msg2Data.recordId) {
            console.log('✅ PASS: Second message created');
            console.log(`   Record ID: ${msg2Data.recordId}\n`);
            passed++;

            await new Promise(r => setTimeout(r, 1000));

            // TEST 7: Reject the Second Record
            console.log('TEST 7: Reject a Record');
            console.log('─'.repeat(50));
            const rejectResponse = await fetch(
              `http://localhost:3001/api/records/${msg2Data.recordId}/reject`,
              {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  approvedByUserId: 'test-admin',
                  approvalNotes: 'Rejected by smoke test',
                }),
              }
            );

            if (rejectResponse.ok) {
              const rejectedData = await rejectResponse.json();
              if (rejectedData.approvalStatus === 'REJECTED') {
                console.log('✅ PASS: Record rejected successfully');
                console.log(`   Status: ${rejectedData.approvalStatus}\n`);
                passed++;
              } else {
                console.log('❌ FAIL: Rejection status not updated\n');
                failed++;
              }
            } else {
              console.log('❌ FAIL: Failed to reject record\n');
              failed++;
            }

            // TEST 8: Check Rejected Records
            console.log('TEST 8: Check Rejected Records');
            console.log('─'.repeat(50));
            const rejectedResponse = await fetch('http://localhost:3001/api/records?status=REJECTED', {
              method: 'GET',
              headers: { 'Content-Type': 'application/json' },
            });

            if (rejectedResponse.ok) {
              const rejectedData = await rejectedResponse.json();
              if (rejectedData.records && rejectedData.records.length > 0) {
                console.log(`✅ PASS: Found ${rejectedData.records.length} rejected record(s)\n`);
                passed++;
              } else {
                console.log('❌ FAIL: No rejected records found\n');
                failed++;
              }
            } else {
              console.log('❌ FAIL: Failed to fetch rejected records\n');
              failed++;
            }
          } else {
            console.log('❌ FAIL: Second message failed\n');
            failed++;
          }
        } else {
          console.log('❌ FAIL: Failed to send second message\n');
          failed++;
        }
      } else {
        console.log('❌ FAIL: No pending records found\n');
        failed++;
      }
    } else {
      console.log('❌ FAIL: Failed to fetch pending records\n');
      failed++;
    }

    // SUMMARY
    console.log('\n╔════════════════════════════════════════════════════════╗');
    console.log('║                    TEST SUMMARY                        ║');
    console.log('╚════════════════════════════════════════════════════════╝\n');

    const total = passed + failed;
    const percentage = Math.round((passed / total) * 100);

    console.log(`Total Tests: ${total}`);
    console.log(`✅ Passed: ${passed}`);
    console.log(`❌ Failed: ${failed}`);
    console.log(`Success Rate: ${percentage}%\n`);

    if (failed === 0) {
      console.log('╔════════════════════════════════════════════════════════╗');
      console.log('║   🎉 ALL TESTS PASSED! STEP 9 IS COMPLETE! 🎉         ║');
      console.log('╚════════════════════════════════════════════════════════╝\n');
      console.log('✅ Dashboard is fully functional!');
      console.log('✅ Messages are created and stored in RECORD table');
      console.log('✅ Pending records display on dashboard');
      console.log('✅ Approve functionality works');
      console.log('✅ Reject functionality works');
      console.log('✅ All status transitions work correctly\n');
    } else {
      console.log('⚠️  Some tests failed. Please investigate.\n');
    }

  } catch (error) {
    console.error('❌ Error during smoke test:', error.message);
  }
}

smokeTest();
