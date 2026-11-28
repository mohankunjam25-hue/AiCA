import { describe, it, expect, vi, beforeEach } from 'vitest';
import { getDailyBoss, summonDailyBoss, dailyBossGeminiClient, SEED_BOSS_PROBLEMS } from '../apps/api/src/controllers/daily-boss.controller';
import { ProblemModel } from '../apps/api/src/models/mongodb/problem.model';
import { SubmissionModel } from '../apps/api/src/models/mongodb/submission.model';

function mockReqRes(options: {
  query?: Record<string, any>;
  params?: Record<string, any>;
  body?: any;
  user?: any;
}) {
  const req: any = {
    query: options.query || {},
    params: options.params || {},
    body: options.body || {},
    user: options.user
  };

  const res: any = {
    statusCode: 200,
    data: null,
    status(code: number) {
      this.statusCode = code;
      return this;
    },
    json(payload: any) {
      this.data = payload;
      return this;
    }
  };

  return { req, res };
}

describe('Daily AI Boss Fight Suite', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('1. should return today\'s Daily Boss challenge with rewards and countdown', async () => {
    // Mock ProblemModel.base.connection.readyState = 1
    (ProblemModel as any).base = { connection: { readyState: 1 } };

    const mockBossDoc = {
      _id: '674000000000000000000001',
      title: SEED_BOSS_PROBLEMS[0].title,
      slug: SEED_BOSS_PROBLEMS[0].slug,
      difficulty: 'HARD',
      tags: ['Daily-Boss', 'AI-Synthesized', 'Dynamic-Programming'],
      description: SEED_BOSS_PROBLEMS[0].description,
      constraints: SEED_BOSS_PROBLEMS[0].constraints,
      examples: SEED_BOSS_PROBLEMS[0].examples,
      timeLimitMs: 2000,
      memoryLimitKb: 262144,
      starterCode: SEED_BOSS_PROBLEMS[0].starterCode,
      testCases: SEED_BOSS_PROBLEMS[0].testCases
    };

    vi.spyOn(ProblemModel, 'findOne').mockReturnValue({
      lean: vi.fn().mockResolvedValue(mockBossDoc)
    } as any);

    const { req, res } = mockReqRes({ user: null });
    await getDailyBoss(req, res);

    expect(res.statusCode).toBe(200);
    expect(res.data.success).toBe(true);
    expect(res.data.data.boss.title).toBe(SEED_BOSS_PROBLEMS[0].title);
    expect(res.data.data.boss.difficulty).toBe('HARD');
    expect(res.data.data.reward.xp).toBe(150);
    expect(res.data.data.isDefeated).toBe(false);
    expect(res.data.data.resetCountdown.formatted).toMatch(/\d+h \d+m/);
  });

  it('2. should mark isDefeated true when authenticated user has an accepted submission', async () => {
    (ProblemModel as any).base = { connection: { readyState: 1 } };

    const mockBossDoc = {
      _id: '674000000000000000000001',
      title: SEED_BOSS_PROBLEMS[0].title,
      slug: SEED_BOSS_PROBLEMS[0].slug,
      difficulty: 'HARD',
      tags: ['Daily-Boss'],
      description: 'Defeat the boss',
      constraints: [],
      examples: [],
      timeLimitMs: 2000,
      memoryLimitKb: 262144,
      testCases: []
    };

    vi.spyOn(ProblemModel, 'findOne').mockReturnValue({
      lean: vi.fn().mockResolvedValue(mockBossDoc)
    } as any);

    const mockSubDoc = {
      _id: 'sub_123',
      executionTimeMs: 14,
      memoryUsedKb: 14200,
      compositeScore: 95,
      language: 'cpp',
      createdAt: new Date().toISOString()
    };

    vi.spyOn(SubmissionModel, 'findOne').mockReturnValue({
      sort: vi.fn().mockReturnValue({
        lean: vi.fn().mockResolvedValue(mockSubDoc)
      })
    } as any);

    const { req, res } = mockReqRes({ user: { id: 'user_456' } });
    await getDailyBoss(req, res);

    expect(res.statusCode).toBe(200);
    expect(res.data.data.isDefeated).toBe(true);
    expect(res.data.data.userSubmission.executionTimeMs).toBe(14);
    expect(res.data.data.userSubmission.compositeScore).toBe(95);
  });

  it('3. should summon a fresh AI Boss problem on demand using AI synthesis', async () => {
    (ProblemModel as any).base = { connection: { readyState: 1 } };

    vi.spyOn(dailyBossGeminiClient, 'generateProblemMaterials').mockResolvedValue({
      title: 'Nether Drake: Dynamic Graph Flow',
      difficulty: 'HARD',
      tags: ['Daily-Boss', 'Graphs'],
      description: 'Find max flow in a graph with time penalties',
      constraints: ['1 <= N <= 100'],
      examples: [{ input: '3 2', output: '5', explanation: 'Max flow is 5' }],
      testCases: [
        { id: 'tc-1', input: '3 2', expectedOutput: '5', isPublic: true, isEdgeCase: false }
      ],
      starterCode: {
        python: 'def solve(): pass',
        cpp: 'int main() {}',
        javascript: 'function solve() {}',
        java: 'class Solution {}'
      }
    } as any);

    const mockCreatedBoss = {
      _id: '674000000000000000000099',
      title: 'Nether Drake: Dynamic Graph Flow',
      slug: 'daily-boss-nether-drake-dynamic-graph-flow-abcd',
      difficulty: 'HARD',
      tags: ['Daily-Boss', 'Graphs', 'AI-Arena']
    };

    vi.spyOn(ProblemModel, 'create').mockResolvedValue(mockCreatedBoss as any);

    const { req, res } = mockReqRes({
      user: { id: 'user_dev' },
      body: { prompt: 'Design a graph flow problem' }
    });

    await summonDailyBoss(req, res);

    expect(res.statusCode).toBe(201);
    expect(res.data.success).toBe(true);
    expect(res.data.data.title).toBe('Nether Drake: Dynamic Graph Flow');
    expect(res.data.data.difficulty).toBe('HARD');
  });
});
