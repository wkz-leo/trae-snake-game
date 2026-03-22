import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { authService } from '../../features/auth/authService';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card } from '../../components/ui/Card';

export const Background: React.FC = () => {
  return (
    <>
      <div className="bg-sphere cyan" />
      <div className="bg-sphere fuchsia" />
    </>
  );
};

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login, setGuest } = useAuthStore();
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await authService.login(username, password);
      login({ id: response.user.id, username: response.user.username, isGuest: false }, response.token);
      navigate('/game');
    } catch (err: any) {
      setError(err.response?.data?.message || '登录失败');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('两次密码不一致');
      return;
    }

    if (password.length < 6) {
      setError('密码至少6位');
      return;
    }

    setLoading(true);

    try {
      const response = await authService.register(username, password);
      login({ id: response.user.id, username: response.user.username, isGuest: false }, response.token);
      navigate('/game');
    } catch (err: any) {
      setError(err.response?.data?.message || '注册失败');
    } finally {
      setLoading(false);
    }
  };

  const handleGuestMode = async () => {
    setError('');
    setLoading(true);

    try {
      const response = await authService.createGuest();
      setGuest(response.token);
      navigate('/game');
    } catch (err: any) {
      setError('游客模式启动失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <Background />

      <Card
        style={{
          padding: '40px',
          width: '100%',
          maxWidth: '400px',
          display: 'flex',
          flexDirection: 'column',
          gap: '24px'
        }}
      >
        <div className="text-center">
          <h1 className="text-3xl font-bold gradient-text" style={{ marginBottom: '8px' }}>
            贪吃蛇大作战
          </h1>
          <p className="text-secondary">经典模式 · 简约风格</p>
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          <Button
            variant={isLoginMode ? 'neon' : 'ghost'}
            onClick={() => setIsLoginMode(true)}
            style={{ flex: 1 }}
          >
            登录
          </Button>
          <Button
            variant={!isLoginMode ? 'neon' : 'ghost'}
            onClick={() => setIsLoginMode(false)}
            style={{ flex: 1 }}
          >
            注册
          </Button>
        </div>

        <form onSubmit={isLoginMode ? handleLogin : handleRegister}>
          <div className="flex-col gap-md" style={{ display: 'flex' }}>
            <Input
              label="用户名"
              placeholder="请输入用户名"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
            />
            <Input
              label="密码"
              type="password"
              placeholder="请输入密码"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={isLoginMode ? 'current-password' : 'new-password'}
            />
            {!isLoginMode && (
              <Input
                label="确认密码"
                type="password"
                placeholder="请再次输入密码"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
              />
            )}

            {error && (
              <p style={{ color: '#ef4444', fontSize: '14px', textAlign: 'center' }}>
                {error}
              </p>
            )}

            <Button type="submit" disabled={loading}>
              {loading ? '处理中...' : (isLoginMode ? '登录' : '注册')}
            </Button>
          </div>
        </form>

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ flex: 1, height: '1px', background: 'var(--border-color)' }} />
          <span className="text-secondary text-sm">或</span>
          <div style={{ flex: 1, height: '1px', background: 'var(--border-color)' }} />
        </div>

        <Button variant="ghost" onClick={handleGuestMode} disabled={loading}>
          游客模式
        </Button>

        <p className="text-center text-sm text-muted" style={{ fontSize: '12px' }}>
          游客模式不保存分数到排行榜
        </p>
      </Card>
    </div>
  );
};

export default LoginPage;
