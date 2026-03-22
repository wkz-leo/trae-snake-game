import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import prisma from '../database/client.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'snake-game-secret-key';

router.post('/register', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: '用户名和密码不能为空' });
    }

    if (username.length < 3 || username.length > 20) {
      return res.status(400).json({ message: '用户名长度应为3-20个字符' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: '密码至少6位' });
    }

    const existingUser = await prisma.user.findUnique({
      where: { username }
    });

    if (existingUser) {
      return res.status(400).json({ message: '用户名已存在' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        username,
        password: hashedPassword,
        isGuest: false
      }
    });

    const token = jwt.sign(
      { userId: user.id, username: user.username },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      user: { id: user.id, username: user.username, isGuest: user.isGuest },
      token
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: '用户名和密码不能为空' });
    }

    const user = await prisma.user.findUnique({
      where: { username }
    });

    if (!user || user.isGuest) {
      return res.status(401).json({ message: '用户名或密码错误' });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({ message: '用户名或密码错误' });
    }

    const token = jwt.sign(
      { userId: user.id, username: user.username },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      user: { id: user.id, username: user.username, isGuest: user.isGuest },
      token
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

router.post('/guest', async (req, res) => {
  try {
    const guestToken = uuidv4();

    const guest = await prisma.user.create({
      data: {
        username: `游客_${guestToken.slice(0, 8)}`,
        password: '',
        isGuest: true,
        guestToken
      }
    });

    res.status(201).json({
      user: { id: guest.id, username: guest.username, isGuest: guest.isGuest },
      token: guestToken
    });
  } catch (error) {
    console.error('Guest creation error:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

router.patch('/guest/:id/bind', async (req, res) => {
  try {
    const { id } = req.params;
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: '用户名和密码不能为空' });
    }

    const guest = await prisma.user.findFirst({
      where: { guestToken: id, isGuest: true }
    });

    if (!guest) {
      return res.status(404).json({ message: '游客不存在' });
    }

    const existingUser = await prisma.user.findUnique({
      where: { username }
    });

    if (existingUser) {
      return res.status(400).json({ message: '用户名已存在' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const updatedUser = await prisma.user.update({
      where: { id: guest.id },
      data: {
        username,
        password: hashedPassword,
        isGuest: false,
        guestToken: null
      }
    });

    const token = jwt.sign(
      { userId: updatedUser.id, username: updatedUser.username },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      user: { id: updatedUser.id, username: updatedUser.username, isGuest: updatedUser.isGuest },
      token
    });
  } catch (error) {
    console.error('Bind guest error:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

export default router;
