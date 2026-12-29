/**
 * Code Execution Service
 * Primary Engine: Judge0 CE API (https://ce.judge0.com)
 * Fallback Engine: Local JS VM for emergency fallback
 */
const axios = require('axios');

const JUDGE0_URL = 'https://ce.judge0.com/submissions?wait=true';

// Map supported language names to Judge0 Language IDs
const JUDGE0_LANG_MAP = {
  javascript: 93, // Node.js 18.15.0
  python: 92,     // Python 3.11.2
  java: 91,       // Java OpenJDK 17.0.6
  cpp: 105,       // C++ GCC 12.2.0
  kotlin: 78,     // Kotlin 1.8.20
};

/**
 * Execute code using Judge0 API with timeout and safe fallback.
 * @param {String} language - Target language (javascript, python, java, cpp, kotlin)
 * @param {String} sourceCode - Complete source code to run
 * @param {String} stdinInput - Standard input string for testcase
 */
const executeCode = async (language, sourceCode, stdinInput = '') => {
  const normalizedLang = (language || 'javascript').toLowerCase();
  const langId = JUDGE0_LANG_MAP[normalizedLang] || JUDGE0_LANG_MAP.javascript;

  try {
    const payload = {
      source_code: sourceCode,
      language_id: langId,
      stdin: stdinInput !== undefined && stdinInput !== null ? String(stdinInput) : '',
    };

    const response = await axios.post(
      JUDGE0_URL,
      payload,
      {
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'CodeDuel/1.0 (Windows; Competitive Coding Platform)',
        },
        timeout: 10000,
      }
    );

    const data = response.data || {};
    const stdout = data.stdout || '';
    const stderr = data.stderr || '';
    const compileOutput = data.compile_output || '';
    const statusId = data.status?.id || 3;

    // Status ID 3 = Accepted, 6 = Compilation Error, 7-12 = Runtime Error/Time Limit Exceeded
    const isCompileErr = statusId === 6 || (compileOutput && !stdout);
    const isRuntimeErr = statusId >= 7 && statusId <= 12;

    return {
      run: {
        stdout: stdout,
        stderr: isRuntimeErr ? (stderr || data.status?.description || 'Runtime error') : stderr,
        code: statusId === 3 ? 0 : 1,
      },
      compile: isCompileErr ? { stderr: compileOutput || stderr || 'Compilation error' } : null,
    };
  } catch (error) {
    console.error(`[EXECUTION SERVICE] Primary execution engine failed (${normalizedLang}):`, error.message);

    // Emergency Local Fallback for JavaScript
    if (normalizedLang === 'javascript') {
      try {
        let output = '';
        const customConsole = {
          log: (...args) => {
            output += args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ') + '\n';
          },
          error: (...args) => {
            output += args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ') + '\n';
          }
        };

        const runFn = new Function('console', 'stdin', `
          ${sourceCode}
        `);
        runFn(customConsole, stdinInput);

        return {
          run: {
            stdout: output,
            stderr: '',
            code: 0,
          },
          compile: null,
        };
      } catch (evalErr) {
        return {
          run: {
            stdout: '',
            stderr: evalErr.message,
            code: 1,
          },
          compile: null,
        };
      }
    }

    return {
      run: {
        stdout: '',
        stderr: `Code execution unavailable: ${error.message}`,
        code: 1,
      },
      compile: null,
    };
  }
};

module.exports = { executeCode };
