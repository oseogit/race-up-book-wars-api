
jest.mock('../../src/repositories/results.repository', () => ({
  findFinishedGamePlayers: jest.fn(),
}));

const resultsRepository = require('../../src/repositories/results.repository');
const { listFinishedGames } = require('../../src/services/results.service');

describe('Results service with mocked repository', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('returns an empty list when no finished games exist', async () => {
    resultsRepository.findFinishedGamePlayers.mockResolvedValue([]);

    const result = await listFinishedGames();

    expect(result).toEqual([]);
    expect(resultsRepository.findFinishedGamePlayers).toHaveBeenCalledTimes(1);
  });

  test('groups finished players and builds the podium', async () => {
    resultsRepository.findFinishedGamePlayers.mockResolvedValue([
      {
        session_code: '123456',
        started_at: '2026-12-05T10:00:00.000Z',
        ended_at: '2026-12-05T10:10:00.000Z',
        school_id: '2099-0001',
        nickname: 'BookRunner',
        score: 100,
        completed: true,
      },
      {
        session_code: '123456',
        started_at: '2026-12-05T10:00:00.000Z',
        ended_at: '2026-12-05T10:10:00.000Z',
        school_id: '2099-0002',
        nickname: 'PageTurner',
        score: 80,
        completed: true,
      },
    ]);

    const result = await listFinishedGames();

    expect(result).toHaveLength(1);
    expect(result[0].session_code).toBe('123456');
    expect(result[0].players).toHaveLength(2);
    expect(result[0].podium[0]).toMatchObject({
      rank: 1,
      school_id: '2099-0001',
      nickname: 'BookRunner',
      score: 100,
    });
    expect(resultsRepository.findFinishedGamePlayers).toHaveBeenCalledTimes(1);
  });
});
