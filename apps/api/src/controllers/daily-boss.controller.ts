import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { createSuccessResponse, createErrorResponse } from '@aica/shared';
import { ProblemModel } from '../models/mongodb/problem.model.js';
import { SubmissionModel } from '../models/mongodb/submission.model.js';
import { GeminiAnalysisClient } from '@aica/ai-engine';

export const dailyBossGeminiClient = new GeminiAnalysisClient();

function checkMongoReady(res: Response): boolean {
  if (ProblemModel.base.connection.readyState !== 1 && mongoose.connection.readyState !== 1) {
    res.status(503).json(
      createErrorResponse('DATABASE_UNAVAILABLE', 'Database is currently offline. Please retry shortly.')
    );
    return false;
  }
  return true;
}

// Curated high-difficulty algorithmic Boss seeds for 100% resilient fallback and instant loading
export const SEED_BOSS_PROBLEMS = [
  {
    title: 'Titan of Dynamic Flow: Optimal Teleportation Grid',
    slug: 'daily-boss-titan-of-dynamic-flow',
    difficulty: 'HARD' as const,
    tags: ['Daily-Boss', 'AI-Synthesized', 'Dynamic-Programming', 'Grid-Graphs'],
    description: `You are trapped in an \`N x M\` quantum energy grid. Each cell \`(r, c)\` has an energy consumption cost \`grid[r][c]\`.\n\nYou start at \`(0, 0)\` and must reach \`(N-1, M-1)\`. At any step, you can move right or down.\n\nHowever, you possess **at most \`K\` quantum teleportation stones**. Using one stone allows you to instantly teleport from your current cell \`(r, c)\` to any cell \`(r + dr, c + dc)\` such that \`dr >= 0, dc >= 0\` and Manhattan distance \`dr + dc <= 3\`, bypassing all energy costs of intermediate cells.\n\nReturn the **minimum total energy cost** to reach the destination \`(N-1, M-1)\`.`,
    constraints: [
      '1 <= N, M <= 100',
      '0 <= K <= 5',
      '-100 <= grid[r][c] <= 1000',
      'Memory Limit: 256MB',
      'Time Limit: 2000ms'
    ],
    examples: [
      {
        input: '3 3 1\n1 99 99\n99 99 99\n99 99 1',
        output: '2',
        explanation: 'Start at (0,0) with cost 1. Use 1 quantum stone to teleport directly to (2,2) with cost 1. Total energy: 2.'
      },
      {
        input: '2 2 0\n5 10\n15 20',
        output: '35',
        explanation: 'Path: (0,0) -> (0,1) -> (1,1) with cost 5 + 10 + 20 = 35.'
      }
    ],
    starterCode: {
      python: `import sys\n\ndef minEnergyGrid(N: int, M: int, K: int, grid: list[list[int]]) -> int:\n    # TODO: Implement 3D DP or Dijkstra state machine\n    return 0\n\nif __name__ == '__main__':\n    lines = sys.stdin.read().split()\n    if lines:\n        N, M, K = int(lines[0]), int(lines[1]), int(lines[2])\n        idx = 3\n        grid = []\n        for _ in range(N):\n            grid.append([int(x) for x in lines[idx:idx+M]])\n            idx += M\n        print(minEnergyGrid(N, M, K, grid))\n`,
      javascript: `const fs = require('fs');\n\nfunction minEnergyGrid(N, M, K, grid) {\n    // TODO: Implement 3D DP or Dijkstra state machine\n    return 0;\n}\n\nconst input = fs.readFileSync(0, 'utf-8').trim().split(/\\s+/);\nif (input.length >= 3) {\n    const N = parseInt(input[0], 10);\n    const M = parseInt(input[1], 10);\n    const K = parseInt(input[2], 10);\n    let idx = 3;\n    const grid = [];\n    for (let r = 0; r < N; r++) {\n        grid.push(input.slice(idx, idx + M).map(Number));\n        idx += M;\n    }\n    console.log(minEnergyGrid(N, M, K, grid));\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n\nusing namespace std;\n\nint minEnergyGrid(int N, int M, int K, vector<vector<int>>& grid) {\n    // TODO: Implement 3D DP or Dijkstra state machine\n    return 0;\n}\n\nint main() {\n    int N, M, K;\n    if (cin >> N >> M >> K) {\n        vector<vector<int>> grid(N, vector<int>(M));\n        for (int i = 0; i < N; i++)\n            for (int j = 0; j < M; j++)\n                cin >> grid[i][j];\n        cout << minEnergyGrid(N, M, K, grid) << endl;\n    }\n    return 0;\n}\n`,
      java: `import java.util.*;\n\npublic class Solution {\n    public static int minEnergyGrid(int N, int M, int K, int[][] grid) {\n        // TODO: Implement 3D DP or Dijkstra state machine\n        return 0;\n    }\n\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        if (sc.hasNextInt()) {\n            int N = sc.nextInt();\n            int M = sc.nextInt();\n            int K = sc.nextInt();\n            int[][] grid = new int[N][M];\n            for (int i = 0; i < N; i++)\n                for (int j = 0; j < M; j++)\n                    grid[i][j] = sc.nextInt();\n            System.out.println(minEnergyGrid(N, M, K, grid));\n        }\n    }\n}\n`
    },
    testCases: [
      { id: 'boss-tc-1', input: '3 3 1\n1 99 99\n99 99 99\n99 99 1', expectedOutput: '2', isPublic: true, isEdgeCase: false, weight: 1.0 },
      { id: 'boss-tc-2', input: '2 2 0\n5 10\n15 20', expectedOutput: '35', isPublic: true, isEdgeCase: false, weight: 1.0 },
      { id: 'boss-tc-3', input: '3 3 2\n0 50 50\n50 50 50\n50 50 0', expectedOutput: '0', isPublic: false, isEdgeCase: true, weight: 1.5 },
      { id: 'boss-tc-4', input: '1 4 1\n10 20 30 40', expectedOutput: '50', isPublic: false, isEdgeCase: false, weight: 1.0 }
    ]
  },
  {
    title: "Chrono-Spanner: Monotonic Segment Tree with Lazy Shifts",
    slug: 'daily-boss-chrono-spanner',
    difficulty: 'HARD' as const,
    tags: ['Daily-Boss', 'AI-Synthesized', 'Segment-Tree', 'Data-Structures'],
    description: `You are given an array of \`N\` timestamps and \`Q\` range queries.\n\nEach query is of two types:\n- \`1 L R X\`: Add \`X\` to all values from index \`L\` to \`R\` (inclusive).\n- \`2 L R\`: Return the **longest contiguous non-decreasing subarray** within the range \`[L, R]\`.\n\nProcess all queries efficiently.`,
    constraints: [
      '1 <= N, Q <= 50000',
      '0 <= L <= R < N',
      '-10^9 <= X <= 10^9'
    ],
    examples: [
      {
        input: '5 3\n1 2 3 2 1\n2 0 4\n1 3 4 5\n2 0 4',
        output: '3\n4',
        explanation: 'Initial longest non-decreasing is [1, 2, 3] (length 3). After update, array becomes [1, 2, 3, 7, 6], max length is [1, 2, 3, 7] (length 4).'
      }
    ],
    starterCode: {
      python: `import sys\n\ndef solveChrono(N: int, arr: list[int], queries: list[list[int]]) -> list[int]:\n    # TODO: Implement Segment Tree with prefix/suffix tracking\n    return []\n\nif __name__ == '__main__':\n    lines = sys.stdin.read().split()\n    if lines:\n        N = int(lines[0])\n        Q = int(lines[1])\n        arr = [int(x) for x in lines[2:2+N]]\n        idx = 2 + N\n        queries = []\n        for _ in range(Q):\n            t = int(lines[idx])\n            if t == 1:\n                queries.append([t, int(lines[idx+1]), int(lines[idx+2]), int(lines[idx+3])])\n                idx += 4\n            else:\n                queries.append([t, int(lines[idx+1]), int(lines[idx+2])])\n                idx += 3\n        for ans in solveChrono(N, arr, queries):\n            print(ans)\n`,
      javascript: `const fs = require('fs');\n\nfunction solveChrono(N, arr, queries) {\n    return [];\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n\nusing namespace std;\n\nint main() {\n    // Chrono Spanner solver\n    return 0;\n}\n`,
      java: `import java.util.*;\n\npublic class Solution {\n    public static void main(String[] args) {}\n}\n`
    },
    testCases: [
      { id: 'boss-cs-1', input: '5 2\n1 2 3 2 1\n2 0 4\n2 0 2', expectedOutput: '3\n3', isPublic: true, isEdgeCase: false, weight: 1.0 }
    ]
  }
];

export async function getDailyBoss(req: Request, res: Response): Promise<void> {
  if (!checkMongoReady(res)) return;

  try {
    const now = new Date();
    const startOfDay = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 0, 0, 0));

    // Look for today's generated or active Boss problem
    let bossProblem: any = await ProblemModel.findOne({
      tags: 'Daily-Boss',
      createdAt: { $gte: startOfDay }
    }).lean();

    // If no boss found for today, check if any Boss problem exists or create one from seeds
    if (!bossProblem) {
      const dayOfYear = Math.floor((now.getTime() - new Date(now.getUTCFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24));
      const seedIndex = Math.abs(dayOfYear) % SEED_BOSS_PROBLEMS.length;
      const seed = SEED_BOSS_PROBLEMS[seedIndex];

      // Check if this specific seed already exists in the database
      bossProblem = await ProblemModel.findOne({ slug: seed.slug }).lean();

      if (!bossProblem) {
        // Create the seeded Boss Problem in MongoDB
        const created = await ProblemModel.create({
          title: seed.title,
          slug: seed.slug,
          status: 'PUBLISHED',
          isCustomPractice: false,
          practiceVisibility: 'CATALOG_APPROVED',
          version: 1,
          difficulty: seed.difficulty,
          tags: seed.tags,
          description: seed.description,
          constraints: seed.constraints,
          examples: seed.examples,
          timeLimitMs: 2000,
          memoryLimitKb: 262144,
          starterCode: seed.starterCode,
          testCases: seed.testCases,
          authorMetadata: {
            username: 'AiCA Boss AI',
            role: 'INSTRUCTOR',
            isAIAssisted: true
          }
        });
        bossProblem = created.toObject();
      }
    }

    // Check if the current user has defeated today's Boss problem
    let isDefeated = false;
    let userSubmission: any = null;

    if (req.user?.id && bossProblem) {
      const pId = bossProblem._id ? bossProblem._id.toString() : bossProblem.id;
      const sub = await SubmissionModel.findOne({
        problemId: pId,
        userId: req.user.id,
        verdict: 'ACCEPTED'
      })
        .sort({ executionTimeMs: 1 })
        .lean();

      if (sub) {
        isDefeated = true;
        userSubmission = {
          executionTimeMs: sub.executionTimeMs,
          memoryUsedKb: sub.memoryUsedKb,
          compositeScore: sub.compositeScore,
          language: sub.language,
          submittedAt: sub.createdAt
        };
      }
    }

    // Compute remaining time until midnight UTC reset
    const tomorrow = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1, 0, 0, 0));
    const msRemaining = tomorrow.getTime() - now.getTime();
    const hoursRemaining = Math.max(0, Math.floor(msRemaining / (1000 * 60 * 60)));
    const minutesRemaining = Math.max(0, Math.floor((msRemaining % (1000 * 60 * 60)) / (1000 * 60)));

    const sanitizedBoss = {
      id: bossProblem._id ? bossProblem._id.toString() : bossProblem.id,
      title: bossProblem.title,
      slug: bossProblem.slug,
      difficulty: bossProblem.difficulty,
      tags: bossProblem.tags || ['Daily-Boss', 'AI-Synthesized'],
      description: bossProblem.description,
      constraints: bossProblem.constraints || [],
      examples: bossProblem.examples || [],
      timeLimitMs: bossProblem.timeLimitMs || 2000,
      memoryLimitKb: bossProblem.memoryLimitKb || 262144,
      starterCode: bossProblem.starterCode || {},
      totalTestCases: (bossProblem.testCases || []).length
    };

    res.status(200).json(
      createSuccessResponse({
        boss: sanitizedBoss,
        isDefeated,
        userSubmission,
        resetCountdown: {
          hours: hoursRemaining,
          minutes: minutesRemaining,
          formatted: `${hoursRemaining}h ${minutesRemaining}m`
        },
        reward: {
          xp: 150,
          ratingGain: '+150 ELO',
          badge: 'Dragon Slayer'
        }
      })
    );
  } catch (err: any) {
    console.error('[DailyBossController] getDailyBoss error:', err.message);
    res.status(500).json(createErrorResponse('INTERNAL_ERROR', 'Failed to retrieve Daily Boss challenge'));
  }
}

export async function summonDailyBoss(req: Request, res: Response): Promise<void> {
  if (!checkMongoReady(res)) return;

  const prompt =
    req.body.prompt ||
    'Design an algorithmic hard duel problem involving state-machine dynamic programming with resource limits or min-cost path in a graph.';

  try {
    const userId = req.user?.id || 'anonymous_student';
    console.log(`[DailyBossController] Summoning new AI Boss duel for user: ${userId}`);

    const generated = await dailyBossGeminiClient.generateProblemMaterials(prompt);
    const rand = Math.random().toString(36).substring(2, 6);
    const slug = `daily-boss-${generated.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40)}-${rand}`;

    const processedTestCases = generated.testCases.map((tc, idx) => ({
      ...tc,
      id: tc.id || `boss-tc-${Date.now()}-${idx + 1}`,
      weight: 1.0,
      isPublic: idx < 2
    }));

    const newBoss = await ProblemModel.create({
      title: generated.title,
      slug,
      status: 'PUBLISHED',
      isCustomPractice: false,
      practiceVisibility: 'CATALOG_APPROVED',
      version: 1,
      difficulty: 'HARD',
      tags: [...(generated.tags || []), 'Daily-Boss', 'AI-Arena'],
      description: generated.description,
      constraints: generated.constraints || [],
      examples: generated.examples || [],
      timeLimitMs: 2000,
      memoryLimitKb: 262144,
      starterCode: generated.starterCode || {},
      testCases: processedTestCases,
      authorMetadata: {
        username: 'AiCA Boss AI',
        role: 'INSTRUCTOR',
        isAIAssisted: true
      }
    });

    res.status(201).json(
      createSuccessResponse(
        {
          id: newBoss._id.toString(),
          title: newBoss.title,
          slug: newBoss.slug,
          difficulty: newBoss.difficulty,
          tags: newBoss.tags,
          totalTestCases: processedTestCases.length
        },
        'A ferocious new AI Boss has entered the Arena! Prepare for combat.'
      )
    );
  } catch (err: any) {
    console.error('[DailyBossController] summonDailyBoss error:', err.message);
    res.status(500).json(
      createErrorResponse('AI_GENERATION_FAILED', `Failed to summon AI Boss: ${err.message}`)
    );
  }
}
