import express from 'express';
import jwt from 'jsonwebtoken';
import prisma from '../database/client.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'snake-game-secret-key';

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: '未授权' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch {
    return res.status(403).json({ message: '令牌无效' });
  }
};

router.post('/record', async (req, res) => {
  try {
    const { score, mode, itemsUsed } = req.body;

    if (score === undefined || score < 0) {
      return res.status(400).json({ message: '无效的分数' });
    }

    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    let userId = null;

    if (token) {
      try {
        const decoded = jwt.verify(token, JWT_SECRET);
        userId = decoded.userId;
      } catch {
        // Invalid token, treat as guest
      }
    }

    const record = await prisma.gameRecord.create({
      data: {
        userId,
        score,
        mode: mode || 'classic',
        itemsUsed: itemsUsed ? JSON.stringify(itemsUsed) : null,
        playedAt: new Date()
      }
    });

    res.status(201).json(record);
  } catch (error) {
    console.error('Record game error:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

router.get('/modes', (req, res) => {
  res.json([
    {
      name: 'classic',
      description: '经典模式 - 传统贪吃蛇玩法'
    },
    {
      name: 'rogue',
      description: 'Rogue模式 - 随机地图，随机道具 (即将推出)'
    }
  ]);
});

router.get('/history', authenticateToken, async (req, res) => {
  try {
    const records = await prisma.gameRecord.findMany({
      where: { userId: req.user.userId },
      orderBy: { playedAt: 'desc' },
      take: 20
    });

    res.json(records);
  } catch (error) {
    console.error('Get history error:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

export default router;
