const io = require('socket.io-client');
const axios = require('axios');

(async () => {
  try {
    const timestamp = Date.now();
    console.log('=== 1. Registering Test Players ===');

    const user1 = (await axios.post('http://localhost:5000/api/auth/register', {
      username: `sync_u1_${timestamp}`,
      email: `sync_u1_${timestamp}@example.com`,
      password: 'Password123!'
    })).data;

    const user2 = (await axios.post('http://localhost:5000/api/auth/register', {
      username: `sync_u2_${timestamp}`,
      email: `sync_u2_${timestamp}@example.com`,
      password: 'Password123!'
    })).data;

    console.log(`Registered User 1 (${user1.username}) & User 2 (${user2.username})`);

    const socket1 = io('http://localhost:5000', { auth: { token: user1.token } });
    const socket2 = io('http://localhost:5000', { auth: { token: user2.token } });

    let activeRoomId = null;

    await new Promise((resolve, reject) => {
      let matched = 0;
      const onMatchFound = (data) => {
        activeRoomId = data.roomId;
        matched++;
        if (matched === 2) {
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

    console.log('=== 3. Testing Active Match Query (GET /api/match/active) ===');
    const activeRes1 = (await axios.get('http://localhost:5000/api/match/active', {
      headers: { Authorization: `Bearer ${user1.token}` }
    })).data;

    console.log('GET /api/match/active response for User 1:', activeRes1);
    if (!activeRes1.active || activeRes1.matchId !== activeRoomId) {
      throw new Error(`Expected active matchId ${activeRoomId}, got ${JSON.stringify(activeRes1)}`);
    }

    console.log('=== 4. Testing Forfeit & Cleanup ===');
    socket1.emit('join_match_room', { matchId: activeRoomId });
    socket2.emit('join_match_room', { matchId: activeRoomId });
    await new Promise(r => setTimeout(r, 500));

    await new Promise((resolve, reject) => {
      socket1.on('forfeit_acknowledged', (data) => {
        console.log('User 1 received forfeit_acknowledged:', data);
        resolve();
      });
      socket1.emit('forfeit_match', { roomId: activeRoomId });
      setTimeout(() => reject(new Error('Forfeit timeout')), 5000);
    });

    console.log('=== 5. Testing Active Match Query After Forfeit ===');
    const activeRes2 = (await axios.get('http://localhost:5000/api/match/active', {
      headers: { Authorization: `Bearer ${user1.token}` }
    })).data;

    console.log('GET /api/match/active response after forfeit:', activeRes2);
    if (activeRes2.active) {
      throw new Error('Active match still returned after forfeit!');
    }

    console.log('=== 6. Verifying Immediate Re-Queueing Without Error ===');
    await new Promise((resolve, reject) => {
      socket1.on('queue_joined', (data) => {
        console.log('User 1 re-queued successfully:', data.message);
        resolve();
      });

      socket1.on('search_error', (err) => {
        reject(new Error(`Re-queue failed: ${err.message}`));
      });

      socket1.emit('join_queue', { difficulty: 'Easy' });
      setTimeout(() => reject(new Error('Re-queue timeout')), 5000);
    });

    socket1.disconnect();
    socket2.disconnect();

    console.log('✅ ALL ACTIVE MATCH SESSION SYNC TESTS PASSED PERFECTLY!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Active Match Sync Test Failed:', err.response?.data || err.message || err);
    process.exit(1);
  }
})();
