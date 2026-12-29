const io = require('socket.io-client');
const axios = require('axios');

(async () => {
  try {
    const timestamp = Date.now();
    console.log('=== 1. Registering Test Players ===');

    const user1 = (await axios.post('http://localhost:5000/api/auth/register', {
      username: `ff_user1_${timestamp}`,
      email: `ff_user1_${timestamp}@example.com`,
      password: 'Password123!'
    })).data;

    const user2 = (await axios.post('http://localhost:5000/api/auth/register', {
      username: `ff_user2_${timestamp}`,
      email: `ff_user2_${timestamp}@example.com`,
      password: 'Password123!'
    })).data;

    console.log(`Registered User 1 (${user1.username}) & User 2 (${user2.username})`);

    // Connect Sockets
    const socket1 = io('http://localhost:5000', { auth: { token: user1.token } });
    const socket2 = io('http://localhost:5000', { auth: { token: user2.token } });

    let activeRoomId = null;

    await new Promise((resolve, reject) => {
      let matchedCount = 0;
      const onMatchFound = (data) => {
        activeRoomId = data.roomId;
        matchedCount++;
        if (matchedCount === 2) {
          console.log(`=== 2. Match Created: ${activeRoomId} ===`);
          resolve();
        }
      };

      socket1.on('match_found', onMatchFound);
      socket2.on('match_found', onMatchFound);

      socket1.emit('join_queue', { difficulty: 'Easy' });
      socket2.emit('join_queue', { difficulty: 'Easy' });

      setTimeout(() => reject(new Error('Matchmaking timeout')), 10000);
    });

    // Enter Match Room
    socket1.emit('join_match_room', { matchId: activeRoomId });
    socket2.emit('join_match_room', { matchId: activeRoomId });
    await new Promise(r => setTimeout(r, 500));

    console.log('=== 3. Testing Forfeit & Exit Flow ===');
    await new Promise((resolve, reject) => {
      let ackReceived = false;
      let wonReceived = false;

      socket1.on('forfeit_acknowledged', (data) => {
        console.log('User 1 received forfeit_acknowledged:', data);
        if (data.success) {
          ackReceived = true;
          if (wonReceived || ackReceived) resolve();
        }
      });

      socket1.on('forfeit_error', (data) => {
        console.log('User 1 received forfeit_error:', data);
        reject(new Error(data.message));
      });

      socket2.on('match_won', (data) => {
        console.log('User 2 received match_won event:', data);
        wonReceived = true;
        if (ackReceived) resolve();
      });

      socket1.on('match_lost', (data) => {
        console.log('User 1 received match_lost event:', data);
      });

      socket1.emit('forfeit_match', { roomId: activeRoomId });

      setTimeout(() => {
        if (ackReceived) resolve();
        else reject(new Error('Forfeit acknowledgment timeout'));
      }, 5000);
    });

    console.log('=== 4. Verifying Session Cleanup & Immediate Re-Queue ===');
    await new Promise((resolve, reject) => {
      socket1.on('queue_joined', (data) => {
        console.log('User 1 re-queued successfully:', data.message);
        resolve();
      });

      socket1.on('search_error', (err) => {
        reject(new Error(`Re-queue failed with error: ${err.message}`));
      });

      socket1.emit('join_queue', { difficulty: 'Easy' });

      setTimeout(() => reject(new Error('Re-queue timeout')), 5000);
    });

    socket1.disconnect();
    socket2.disconnect();

    console.log('✅ ALL SESSION SAFETY INTEGRATION TESTS PASSED PERFECTLY!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Session Safety Test Failed:', err.response?.data || err.message || err);
    process.exit(1);
  }
})();
