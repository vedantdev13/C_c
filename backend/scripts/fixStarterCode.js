/**
 * Migration Script: Fix Starter Code
 * 
 * Root cause: problemData.js seeded complete solved solutions as `starterCode`
 * instead of blank templates. The seeder used $setOnInsert so existing documents
 * were never updated after initial seed.
 *
 * This script resets ALL problems in the DB to use clean blank starter templates
 * per language, matching the function signatures from their starterCode.
 *
 * Run: node scripts/fixStarterCode.js
 */

require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const Problem = require('../src/models/Problem');

// Canonical blank starters — keyed by language.
// These match the function signatures used throughout problemData.js.
const BLANK_STARTERS = {
  javascript: 'function solve(...args) {\n  // Write your solution here\n}',
  python: 'def solve(*args):\n    # Write your solution here\n    pass',
  java: 'public class Solution {\n    public static void main(String[] args) {\n        // Write your solution here\n    }\n}',
  cpp: '#include <iostream>\nusing namespace std;\n\nint main() {\n    // Write your solution here\n    return 0;\n}',
};

async function fixStarterCode() {
  const MONGO_URI = process.env.MONGO_URI || process.env.MONGODB_URI;
  if (!MONGO_URI) {
    console.error('ERROR: MONGO_URI not found in environment.');
    process.exit(1);
  }

  await mongoose.connect(MONGO_URI);
  console.log('Connected to MongoDB.');

  const problems = await Problem.find({});
  console.log(`Found ${problems.length} problems. Updating starterCode...`);

  let updated = 0;
  for (const problem of problems) {
    await Problem.updateOne(
      { _id: problem._id },
      {
        $set: {
          'starterCode.javascript': BLANK_STARTERS.javascript,
          'starterCode.python': BLANK_STARTERS.python,
          'starterCode.java': BLANK_STARTERS.java,
          'starterCode.cpp': BLANK_STARTERS.cpp,
        },
      }
    );
    updated++;
    console.log(`  ✓ Fixed: ${problem.title}`);
  }

  console.log(`\nDone. Updated ${updated}/${problems.length} problems.`);
  await mongoose.disconnect();
  console.log('Disconnected.');
}

fixStarterCode().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
