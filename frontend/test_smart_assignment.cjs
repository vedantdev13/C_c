const mongoose = require('../backend/node_modules/mongoose');
const axios = require('axios');

(async () => {
  try {
    const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/coding-duel';
    await mongoose.connect(MONGO_URI);

    console.log('=== 1. Testing Expanded Production Problem Bank (56 Problems) ===');
    const {
      seedProblems,
      getRandomProblem,
      getSmartProblemForMatch,
      resolveDifficultyFromRating,
      getPracticeProblem,
      getDailyChallenge,
      getProblemsByTopic,
      getProblemById
    } = require('../backend/src/services/problemService');
    const Problem = require('../backend/src/models/Problem');

    await seedProblems();

    const easyCount = await Problem.countDocuments({ difficulty: 'Easy', active: true });
    const mediumCount = await Problem.countDocuments({ difficulty: 'Medium', active: true });
    const hardCount = await Problem.countDocuments({ difficulty: 'Hard', active: true });
    const totalCount = await Problem.countDocuments({ active: true });

    console.log(`Problem Bank Counts -> Easy: ${easyCount}, Medium: ${mediumCount}, Hard: ${hardCount}, Total Active: ${totalCount}`);

    if (easyCount < 20) throw new Error(`Expected at least 20 Easy problems, got ${easyCount}`);
    if (mediumCount < 20) throw new Error(`Expected at least 20 Medium problems, got ${mediumCount}`);
    if (hardCount < 14) throw new Error(`Expected at least 14 Hard problems, got ${hardCount}`);

    console.log('SUCCESS: Expanded Problem Bank meets production targets (20+ Easy, 20+ Medium, 14+ Hard)!');

    console.log('=== 2. Testing Anti-Repetition Engine ===');
    const assignedIds = [];
    for (let i = 0; i < 15; i++) {
      const prob = await getRandomProblem('Easy');
      assignedIds.push(prob._id.toString());
    }

    const uniqueAssigned = new Set(assignedIds);
    console.log(`Unique problems selected over 15 consecutive Easy assignments: ${uniqueAssigned.size} out of 15`);
    if (uniqueAssigned.size < 8) {
      throw new Error('Anti-repetition engine failed: too many repetitive problem selections');
    }
    console.log('SUCCESS: Anti-repetition engine efficiently distributes problem selection!');

    console.log('=== 3. Testing Rating Based Difficulty Selection ===');
    let easySampleCount = 0;
    for (let i = 0; i < 20; i++) {
      const diff = resolveDifficultyFromRating(900, 950);
      if (diff === 'Easy') easySampleCount++;
    }
    console.log(`Rating < 1200 difficulty distribution (20 samples): ${easySampleCount} Easy, ${20 - easySampleCount} Medium`);
    if (easySampleCount < 10) throw new Error('Expected rating < 1200 to yield mostly Easy problems');

    let hardSampleCount = 0;
    for (let i = 0; i < 20; i++) {
      const diff = resolveDifficultyFromRating(1900, 2100);
      if (diff === 'Hard') hardSampleCount++;
    }
    console.log(`Rating >= 1800 difficulty distribution (20 samples): ${20 - hardSampleCount} Medium, ${hardSampleCount} Hard`);

    console.log('=== 4. Testing Friend Challenge & Contest Integrity ===');
    const timestamp = Date.now();
    const userA = (await axios.post('http://localhost:5000/api/auth/register', {
      username: 'smart_user_a_' + timestamp,
      email: 'smart_user_a_' + timestamp + '@example.com',
      password: 'Password123!'
    })).data;

    const userB = (await axios.post('http://localhost:5000/api/auth/register', {
      username: 'smart_user_b_' + timestamp,
      email: 'smart_user_b_' + timestamp + '@example.com',
      password: 'Password123!'
    })).data;

    const headersA = { headers: { Authorization: 'Bearer ' + userA.token } };
    const headersB = { headers: { Authorization: 'Bearer ' + userB.token } };

    // Friend challenge with Hard difficulty override
    const challengeRes = (await axios.post('http://localhost:5000/api/challenge/create', { difficulty: 'Hard' }, headersA)).data;
    const joinRes = (await axios.post('http://localhost:5000/api/challenge/join', { inviteCode: challengeRes.inviteCode }, headersB)).data;

    console.log('Friend Challenge Manual Difficulty:', joinRes.matchPayload.difficulty, 'Assigned Problem Difficulty:', joinRes.matchPayload.problem.difficulty);
    if (joinRes.matchPayload.problem.difficulty !== 'Hard') {
      throw new Error('Friend Challenge failed to respect manually selected difficulty!');
    }

    console.log('=== 5. Testing Future Scalability Helpers ===');
    const practiceProb = await getPracticeProblem({ difficulty: 'Medium', topic: 'Dynamic Programming' });
    console.log('Practice Mode Problem:', practiceProb.title, practiceProb.tags);
    if (!practiceProb || !practiceProb.tags.includes('Dynamic Programming')) {
      throw new Error('Practice problem helper failed topic filter');
    }

    const dailyChallenge = await getDailyChallenge();
    console.log('Daily Challenge Problem:', dailyChallenge.title);
    if (!dailyChallenge) throw new Error('Daily challenge generator failed');

    const dpProblems = await getProblemsByTopic('Array');
    console.log(`Found ${dpProblems.length} active problems for topic "Array"`);

    await mongoose.disconnect();
    console.log('\nALL PRODUCTION SMART PROBLEM ASSIGNMENT TESTS PASSED PERFECTLY!');
    process.exit(0);
  } catch (err) {
    console.error('TEST FAILURE:', err.message || err);
    process.exit(1);
  }
})();
