/**
 * Problem Model
 * Represents a competitive programming question in the database.
 */
const mongoose = require('mongoose');

const problemSchema = mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    difficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard'],
      default: 'Easy',
    },
    description: {
      type: String,
      required: true,
    },
    constraints: [
      {
        type: String,
      },
    ],
    examples: [
      {
        input: { type: String, required: true },
        output: { type: String, required: true },
        explanation: { type: String },
      },
    ],
    starterCode: {
      javascript: { type: String, default: 'function solve(input) {\n  // Write your solution here\n  return input;\n}' },
      python: { type: String, default: 'def solve(input):\n    # Write your solution here\n    return input' },
      java: { type: String, default: 'public class Solution {\n    public static void main(String[] args) {\n        // Write your solution here\n    }\n}' },
      cpp: { type: String, default: '#include <iostream>\nusing namespace std;\n\nint main() {\n    // Write your solution here\n    return 0;\n}' },
    },
    supportedLanguages: {
      type: [String],
      default: ['javascript', 'python', 'java', 'cpp'],
    },
    visibleTestCases: [
      {
        input: { type: String, required: true },
        expectedOutput: { type: String, required: true },
      },
    ],
    hiddenTestCases: [
      {
        input: { type: String, required: true },
        expectedOutput: { type: String, required: true },
      },
    ],
    tags: [
      {
        type: String,
      },
    ],
    estimatedTime: {
      type: Number,
      default: 15,
    },
    companies: [
      {
        type: String,
      },
    ],
    active: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const Problem = mongoose.model('Problem', problemSchema);

module.exports = Problem;
