/**
 * Fix problemData.js — Replace all starterCode with blank templates
 */
const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '../src/services/problemData.js');
let content = fs.readFileSync(filePath, 'utf8');

const blankJS = 'function solve(...args) {\\n  // Write your solution here\\n}';
const blankPY = 'def solve(*args):\\n    # Write your solution here\\n    pass';
const blankJAVA = 'public class Solution {\\n    public static void main(String[] args) {\\n        // Write your solution here\\n    }\\n}';
const blankCPP = '#include <iostream>\\nusing namespace std;\\n\\nint main() {\\n    // Write your solution here\\n    return 0;\\n}';

const replacement = [
  '    starterCode: {',
  `      javascript: '${blankJS}',`,
  `      python: '${blankPY}',`,
  `      java: '${blankJAVA}',`,
  `      cpp: '${blankCPP}',`,
  '    },'
].join('\n');

// Match each starterCode block: from 'starterCode: {' to its closing '},'
// The blocks may span multiple lines and contain nested content
const starterCodeBlockRegex = /    starterCode: \{[\s\S]*?\n    \},/g;

const matches = content.match(starterCodeBlockRegex);
const count = matches ? matches.length : 0;

const newContent = content.replace(starterCodeBlockRegex, replacement);

fs.writeFileSync(filePath, newContent, 'utf8');
console.log(`Replaced ${count} starterCode blocks with blank templates.`);
console.log('Done.');
