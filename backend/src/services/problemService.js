/**
 * Problem Service & Smart Assignment Engine
 * Manages database problem querying, repository seeding (56 DSA problems),
 * rating-based difficulty mapping, anti-repetition filtering, and evaluation.
 */
const Problem = require('../models/Problem');
const INITIAL_PROBLEMS = require('./problemData');
const { executeCode } = require('./codeExecutor');

// Global rolling memory for recent problem assignments (prevents repetition across matches)
const RECENT_ASSIGNMENTS_CAPACITY = 20;
const globalRecentAssignments = [];

let isSeededFlag = false;

/**
 * Seed initial problems into MongoDB if missing or outdated
 */
const seedProblems = async () => {
  if (isSeededFlag) return;
  try {
    let syncedCount = 0;
    for (const prob of INITIAL_PROBLEMS) {
      await Problem.findOneAndUpdate(
        { slug: prob.slug },
        {
          $set: {
            title: prob.title,
            difficulty: prob.difficulty,
            description: prob.description,
            constraints: prob.constraints,
            examples: prob.examples,
            supportedLanguages: prob.supportedLanguages,
            visibleTestCases: prob.visibleTestCases,
            hiddenTestCases: prob.hiddenTestCases,
            tags: prob.tags,
            estimatedTime: prob.estimatedTime,
            companies: prob.companies,
            active: prob.active,
          },
        },
        { upsert: true, new: true }
      );
      syncedCount++;
    }
    isSeededFlag = true;
    console.log(`[PROBLEM SERVICE] Synchronized ${syncedCount} curated problems in MongoDB repository.`);
  } catch (err) {
    console.error('Error seeding problems:', err);
  }
};


const seedProblemsIfEmpty = seedProblems;

/**
 * Anti-repetition aware random problem selection via MongoDB Aggregation
 * @param {String} difficulty - 'Easy', 'Medium', 'Hard'
 * @param {Array} excludeIds - Array of ObjectIds or String IDs to exclude
 */
const getRandomProblem = async (difficulty, excludeIds = []) => {
  await seedProblems();

  // Combine global recent assignments with caller-specified excluded IDs
  const excludeList = Array.from(
    new Set([
      ...globalRecentAssignments.map(id => id.toString()),
      ...excludeIds.map(id => id ? id.toString() : null).filter(Boolean)
    ])
  ).map(id => {
    try {
      return new (require('mongoose').Types.ObjectId)(id);
    } catch {
      return id;
    }
  });

  const matchCriteria = { active: true };
  if (difficulty) {
    matchCriteria.difficulty = difficulty;
  }

  // Attempt 1: Filter active problems excluding recently assigned ones
  if (excludeList.length > 0) {
    matchCriteria._id = { $nin: excludeList };
  }

  let samples = await Problem.aggregate([
    { $match: matchCriteria },
    { $sample: { size: 1 } },
  ]);

  // Fallback 1: If anti-repetition exclusion returned 0 results, relax exclude filter
  if ((!samples || samples.length === 0) && excludeList.length > 0) {
    delete matchCriteria._id;
    samples = await Problem.aggregate([
      { $match: matchCriteria },
      { $sample: { size: 1 } },
    ]);
  }

  // Fallback 2: If difficulty filter returned 0 results, sample any active problem
  if ((!samples || samples.length === 0) && difficulty) {
    samples = await Problem.aggregate([
      { $match: { active: true } },
      { $sample: { size: 1 } },
    ]);
  }

  let problemDoc = null;
  if (samples && samples.length > 0) {
    problemDoc = await Problem.findById(samples[0]._id);
  } else {
    problemDoc = await Problem.findOne();
  }

  // Record assignment in global rolling memory
  if (problemDoc) {
    globalRecentAssignments.push(problemDoc._id.toString());
    if (globalRecentAssignments.length > RECENT_ASSIGNMENTS_CAPACITY) {
      globalRecentAssignments.shift();
    }
  }

  return problemDoc;
};

/**
 * Determine problem difficulty based on player rating
 * Rating Mapping Rules:
 * - Rating < 1200: 80% Easy, 20% Medium
 * - 1200 - 1500: 50% Easy, 50% Medium
 * - 1500 - 1800: 80% Medium, 20% Hard
 * - Rating >= 1800: 50% Medium, 50% Hard
 */
const resolveDifficultyFromRating = (p1Rating = 1200, p2Rating = 1200) => {
  const avgRating = (p1Rating + p2Rating) / 2;
  const rand = Math.random();

  if (avgRating < 1200) {
    return rand < 0.8 ? 'Easy' : 'Medium';
  } else if (avgRating < 1500) {
    return rand < 0.5 ? 'Easy' : 'Medium';
  } else if (avgRating < 1800) {
    return rand < 0.8 ? 'Medium' : 'Hard';
  } else {
    return rand < 0.5 ? 'Medium' : 'Hard';
  }
};

/**
 * Smart Problem Assignment Engine for Matchmaking
 * @param {Object} params - { player1Rating, player2Rating, difficulty, excludeIds }
 */
const getSmartProblemForMatch = async ({ player1Rating, player2Rating, difficulty, excludeIds = [] }) => {
  // If difficulty is manually specified (e.g. Friend Challenge), respect it. Otherwise calculate based on rating.
  const targetDifficulty = difficulty || resolveDifficultyFromRating(player1Rating, player2Rating);
  return await getRandomProblem(targetDifficulty, excludeIds);
};

/**
 * Get Problem for Match (Backward compatibility wrapper)
 */
const getProblemForMatch = async (difficulty = 'Easy', extraParams = {}) => {
  if (typeof extraParams === 'object' && (extraParams.p1Rating || extraParams.p2Rating)) {
    return await getSmartProblemForMatch({
      player1Rating: extraParams.p1Rating,
      player2Rating: extraParams.p2Rating,
      difficulty,
      excludeIds: extraParams.excludeIds || []
    });
  }
  return await getRandomProblem(difficulty, extraParams.excludeIds || []);
};

/**
 * Get Problem by ID (masks hiddenTestCases unless includeHidden is true)
 */
const getProblemById = async (id, includeHidden = false) => {
  const query = Problem.findById(id);
  if (!includeHidden) {
    query.select('-hiddenTestCases');
  }
  return await query.exec();
};

/**
 * Get Active Problems by Difficulty
 */
const getProblemsByDifficulty = async (difficulty) => {
  return await Problem.find({ difficulty, active: true }).select('-hiddenTestCases');
};

/**
 * Get Active Problems by Topic / Tag
 */
const getProblemsByTopic = async (topic) => {
  return await Problem.find({ tags: topic, active: true }).select('-hiddenTestCases');
};

/**
 * Practice Problem Selector (For Practice Mode / Random Practice)
 */
const getPracticeProblem = async ({ difficulty, topic, excludeIds = [] } = {}) => {
  await seedProblems();
  const matchCriteria = { active: true };
  if (difficulty) matchCriteria.difficulty = difficulty;
  if (topic) matchCriteria.tags = topic;

  if (excludeIds.length > 0) {
    matchCriteria._id = { $nin: excludeIds.map(id => new (require('mongoose').Types.ObjectId)(id)) };
  }

  let samples = await Problem.aggregate([
    { $match: matchCriteria },
    { $sample: { size: 1 } },
  ]);

  if ((!samples || samples.length === 0) && excludeIds.length > 0) {
    delete matchCriteria._id;
    samples = await Problem.aggregate([
      { $match: matchCriteria },
      { $sample: { size: 1 } },
    ]);
  }

  if (!samples || samples.length === 0) {
    return await Problem.findOne();
  }

  return await Problem.findById(samples[0]._id);
};

/**
 * Get Daily Challenge Problem (Determined by date seed)
 */
const getDailyChallenge = async () => {
  await seedProblems();
  const todayStr = new Date().toISOString().slice(0, 10);
  let hash = 0;
  for (let i = 0; i < todayStr.length; i++) {
    hash = todayStr.charCodeAt(i) + ((hash << 5) - hash);
  }
  const activeProblems = await Problem.find({ active: true }).select('-hiddenTestCases');
  if (activeProblems.length === 0) return null;
  const index = Math.abs(hash) % activeProblems.length;
  return activeProblems[index];
};

/**
 * Helper: Wrap source code with driver execution harness if appropriate
 */
const buildExecutionCode = (language, code, inputStr) => {
  const normLang = (language || 'javascript').toLowerCase();

  if (normLang === 'javascript') {
    return `
${code}

if (typeof solve === 'function' || typeof solution === 'function') {
  const fn = typeof solve === 'function' ? solve : solution;
  try {
    let parsedInput;
    try {
      parsedInput = JSON.parse('[' + ${JSON.stringify(inputStr)} + ']');
    } catch(e) {
      parsedInput = [${JSON.stringify(inputStr)}];
    }
    const res = Array.isArray(parsedInput) ? fn(...parsedInput) : fn(${JSON.stringify(inputStr)});
    if (res !== undefined) {
      console.log(typeof res === 'object' ? JSON.stringify(res) : res);
    }
  } catch(err) {
    console.error(err.message);
  }
}
`;
  }

  if (normLang === 'python') {
    return `
import json, sys

${code}

fn = globals().get('solve') or globals().get('solution')
if fn:
    try:
        raw_input = ${JSON.stringify(inputStr)}
        try:
            parsed = json.loads('[' + raw_input + ']')
            res = fn(*parsed) if isinstance(parsed, list) else fn(raw_input)
        except Exception:
            res = fn(raw_input)
        if res is not None:
            print(json.dumps(res) if isinstance(res, (list, dict, bool)) else res)
    except Exception as e:
        sys.stderr.write(str(e))
`;
  }

  if (normLang === 'java') {
    if (code.includes('public static void main') || code.includes('static void main')) {
      return code;
    }
    return `
import java.util.*;
import java.io.*;

${code}

public class Main {
    public static void main(String[] args) {
        try {
            Solution sol = new Solution();
            java.lang.reflect.Method target = null;
            for (java.lang.reflect.Method m : Solution.class.getDeclaredMethods()) {
                if (!m.getName().equals("main")) {
                    target = m;
                    break;
                }
            }
            if (target != null) {
                target.setAccessible(true);
                Class<?>[] paramTypes = target.getParameterTypes();
                Object[] invokeArgs = new Object[paramTypes.length];
                
                String raw = ${JSON.stringify(inputStr)};
                String[] parts = raw.split(",\\\\s*(?![^\\\\[]*\\\\])");
                
                for (int i = 0; i < paramTypes.length && i < parts.length; i++) {
                    String p = parts[i].trim();
                    Class<?> pt = paramTypes[i];
                    if (pt == int[].class) {
                        p = p.replaceAll("[\\\\[\\\\]\\\\s]", "");
                        if (p.isEmpty()) invokeArgs[i] = new int[0];
                        else {
                            String[] numStrs = p.split(",");
                            int[] arr = new int[numStrs.length];
                            for (int k = 0; k < numStrs.length; k++) arr[k] = Integer.parseInt(numStrs[k].trim());
                            invokeArgs[i] = arr;
                        }
                    } else if (pt == int.class || pt == Integer.class) {
                        invokeArgs[i] = Integer.parseInt(p);
                    } else if (pt == String.class) {
                        invokeArgs[i] = p.replaceAll("^\\"|\\"$", "");
                    } else if (pt == boolean.class || pt == Boolean.class) {
                        invokeArgs[i] = Boolean.parseBoolean(p);
                    }
                }
                
                Object result = target.invoke(sol, invokeArgs);
                if (result != null) {
                    if (result instanceof int[]) {
                        System.out.println(Arrays.toString((int[]) result).replaceAll("\\\\s+", ""));
                    } else {
                        System.out.println(result);
                    }
                }
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
    }
}
`;
  }

  if (normLang === 'cpp') {
    if (code.includes('int main') || code.includes('void main')) {
      return code;
    }
    return `
#include <iostream>
#include <vector>
#include <string>
#include <algorithm>
using namespace std;

${code}

int main() {
    return 0;
}
`;
  }

  return code;
};

/**
 * Output Comparison Helper
 * Normalizes quotes, whitespace, line breaks, arrays, and booleans for comparison.
 */
const compareOutputs = (actual, expected) => {
  if (actual === undefined || actual === null) actual = '';
  if (expected === undefined || expected === null) expected = '';

  const cleanActual = String(actual).trim();
  const cleanExpected = String(expected).trim();

  if (cleanActual === cleanExpected) return true;
  if (cleanActual.toLowerCase() === cleanExpected.toLowerCase()) return true;

  const normActual = cleanActual.replace(/\r\n/g, '\n').replace(/\s+/g, '');
  const normExpected = cleanExpected.replace(/\r\n/g, '\n').replace(/\s+/g, '');

  if (normActual === normExpected) return true;

  try {
    const aJson = JSON.parse(cleanActual);
    const eJson = JSON.parse(cleanExpected);
    return JSON.stringify(aJson) === JSON.stringify(eJson);
  } catch (e) {
    // Non-JSON comparison fallback
  }

  return false;
};

/**
 * Evaluate code submission against test cases
 */
const evaluateSubmission = async ({ problem, code, language, isSubmit = false }) => {
  const visible = problem.visibleTestCases || [];
  const hidden = problem.hiddenTestCases || [];
  const testCasesToRun = isSubmit ? [...visible, ...hidden] : visible;

  if (!testCasesToRun || testCasesToRun.length === 0) {
    return {
      allPassed: false,
      passedCount: 0,
      totalCount: 0,
      verdict: 'NO TEST CASES',
      userOutput: '',
      error: 'No test cases found for problem.',
      results: [],
    };
  }

  let passedCount = 0;
  let compileError = false;
  let runtimeError = false;
  const caseResults = [];
  let firstUserOutput = '';
  let firstErrorLog = '';

  for (let idx = 0; idx < testCasesToRun.length; idx++) {
    const tc = testCasesToRun[idx];
    const codeWithHarness = buildExecutionCode(language, code, tc.input);
    const execRes = await executeCode(language, codeWithHarness, tc.input);

    const compileErr = execRes.compile?.stderr || '';
    const runErr = execRes.run?.stderr || '';

    if (compileErr || (execRes.run?.code !== 0 && (runErr.includes('SyntaxError') || runErr.includes('CompileError')))) {
      compileError = true;
      firstErrorLog = compileErr || runErr;
      break;
    }

    if (execRes.run?.code !== 0 && runErr && !runErr.includes('Warning')) {
      runtimeError = true;
      if (!firstErrorLog) firstErrorLog = runErr;
    }

    const actualOutput = (execRes.run?.stdout || '').trim();
    const expectedOutput = (tc.expectedOutput || '').trim();

    if (idx === 0) {
      firstUserOutput = actualOutput;
    }

    const isMatch = compareOutputs(actualOutput, expectedOutput);

    if (isMatch && !runtimeError) {
      passedCount++;
      caseResults.push({
        testCase: idx + 1,
        input: tc.input,
        expected: tc.expectedOutput,
        actual: actualOutput,
        passed: true,
      });
    } else {
      caseResults.push({
        testCase: idx + 1,
        input: tc.input,
        expected: tc.expectedOutput,
        actual: actualOutput,
        passed: false,
        error: runErr || null,
      });
    }
  }

  const totalCount = testCasesToRun.length;
  const allPassed = !compileError && !runtimeError && (passedCount === totalCount);

  let verdict = 'WRONG ANSWER';
  if (compileError) {
    verdict = 'COMPILATION ERROR';
  } else if (runtimeError && passedCount === 0) {
    verdict = 'RUNTIME ERROR';
  } else if (allPassed) {
    verdict = 'ACCEPTED';
  }

  return {
    allPassed,
    passedCases: passedCount,
    passedCount,
    totalCases: totalCount,
    totalCount,
    verdict,
    userOutput: firstUserOutput || (allPassed ? 'Execution successful' : ''),
    error: firstErrorLog,
    results: caseResults,
  };
};

module.exports = {
  seedProblems,
  seedProblemsIfEmpty,
  getRandomProblem,
  getSmartProblemForMatch,
  resolveDifficultyFromRating,
  getProblemById,
  getProblemsByDifficulty,
  getProblemsByTopic,
  getPracticeProblem,
  getDailyChallenge,
  getProblemForMatch,
  evaluateSubmission,
};
