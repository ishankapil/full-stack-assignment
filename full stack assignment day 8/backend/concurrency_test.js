const { Database } = require('./dist/db');

async function runTest() {
  console.log("=========================================");
  console.log("Running Concurrency Double-Booking Test...");
  console.log("=========================================");

  // Initialize DB and ensure clean state
  await Database.getShows();
  
  const showId = 'show-1';
  const seatIds = ['A1', 'A2']; // Target seats to double-book
  
  console.log(`Triggering 20 parallel requests to lock seats: ${seatIds.join(', ')}...`);

  const promises = [];
  for (let i = 0; i < 20; i++) {
    promises.push(
      Database.createBooking(showId, seatIds)
        .then((booking) => {
          return { success: true, id: i, bookingId: booking.id };
        })
        .catch((error) => {
          return { success: false, id: i, error: error.message };
        })
    );
  }

  const results = await Promise.all(promises);

  const successes = results.filter(r => r.success);
  const failures = results.filter(r => !r.success);

  console.log("\n--- Dispatch Results ---");
  results.forEach(res => {
    if (res.success) {
      console.log(`Request #${res.id}: SUCCESS (Booking ID: ${res.bookingId})`);
    } else {
      console.log(`Request #${res.id}: FAILED (${res.error})`);
    }
  });

  console.log("\n--- Summary ---");
  console.log(`Total parallel requests sent: ${results.length}`);
  console.log(`Successful locks: ${successes.length}`);
  console.log(`Rejected requests: ${failures.length}`);

  if (successes.length === 1) {
    console.log("\n[TEST PASSED] Concurrency check succeeded! Exactly 1 booking was created. 19 requests were rejected.");
    
    // Clean up
    console.log("Cleaning up by cancelling the test booking...");
    await Database.cancelBooking(successes[0].bookingId);
    console.log("Database restored to original state. Test complete.");
  } else {
    console.error(`\n[TEST FAILED] Critical double-booking vulnerability! Expected exactly 1 success, but got ${successes.length}.`);
    process.exit(1);
  }
}

runTest().catch((err) => {
  console.error("Test execution failed:", err);
  process.exit(1);
});
