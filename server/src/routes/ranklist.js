import express from 'express';
import prisma from '../database/client.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const pageSize = parseInt(req.query.pageSize) || 10;
    const skip = (page - 1) * pageSize;

    const records = await prisma.$queryRaw`
      SELECT
        u.username,
        gr.score,
        gr.playedAt
      FROM GameRecord gr
      INNER JOIN User u ON gr.userId = u.id
      WHERE u.isGuest = 0
      AND gr.id IN (
        SELECT MAX(id)
        FROM GameRecord
        WHERE userId IS NOT NULL
        GROUP BY userId
      )
      ORDER BY gr.score DESC
      LIMIT ${pageSize}
      OFFSET ${skip}
    `;

    const totalResult = await prisma.$queryRaw`
      SELECT COUNT(DISTINCT userId) as total
      FROM GameRecord
      WHERE userId IS NOT NULL
    `;

    const total = totalResult[0]?.total || 0;

    const entries = records.map((record, index) => ({
      rank: skip + index + 1,
      username: record.username,
      score: record.score,
      playedAt: record.playedAt.toISOString()
    }));

    res.json({
      entries,
      total,
      page,
      pageSize
    });
  } catch (error) {
    console.error('Get ranklist error:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

router.get('/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    const userRecord = await prisma.gameRecord.findFirst({
      where: { userId: parseInt(userId) },
      orderBy: { score: 'desc' }
    });

    if (!userRecord) {
      return res.json({ rank: 0, total: 0 });
    }

    const rankResult = await prisma.$queryRaw`
      SELECT COUNT(DISTINCT userId) + 1 as rank
      FROM GameRecord
      WHERE userId IS NOT NULL
      AND score > ${userRecord.score}
    `;

    const totalResult = await prisma.$queryRaw`
      SELECT COUNT(DISTINCT userId) as total
      FROM GameRecord
      WHERE userId IS NOT NULL
    `;

    res.json({
      rank: rankResult[0]?.rank || 0,
      total: totalResult[0]?.total || 0
    });
  } catch (error) {
    console.error('Get user rank error:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

export default router;
