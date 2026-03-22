import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ranklistService } from '../../features/ranking/ranklistService';
import { useAuthStore } from '../../stores/authStore';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import type { RanklistEntry } from '../../types/game';

const RanklistPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuthStore();
  const [rankings, setRankings] = useState<RanklistEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const pageSize = 10;

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    const fetchRankings = async () => {
      setLoading(true);
      try {
        const data = await ranklistService.getRanklist(page, pageSize);
        setRankings(data.entries);
        setTotal(data.total);
      } catch (err) {
        console.error('Failed to fetch rankings:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchRankings();
  }, [page]);

  const getRarityColor = (rank: number) => {
    if (rank === 1) return '#f59e0b';
    if (rank === 2) return '#94a3b8';
    if (rank === 3) return '#cd7f32';
    return 'var(--text-secondary)';
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('zh-CN', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const totalPages = Math.ceil(total / pageSize);

  return (
    <div className="page-container">
      <div className="bg-sphere cyan" />
      <div className="bg-sphere fuchsia" />

      <Card
        style={{
          padding: '32px',
          width: '100%',
          maxWidth: '700px',
          display: 'flex',
          flexDirection: 'column',
          gap: '24px',
          zIndex: 1
        }}
      >
        <div className="text-center">
          <h1 className="text-2xl font-bold gradient-text">排行榜</h1>
          <p className="text-secondary text-sm" style={{ marginTop: '8px' }}>
            恭喜上榜的玩家！
          </p>
        </div>

        {loading ? (
          <div className="text-center text-secondary" style={{ padding: '40px' }}>
            加载中...
          </div>
        ) : rankings.length === 0 ? (
          <div className="text-center text-secondary" style={{ padding: '40px' }}>
            暂无排行榜数据
          </div>
        ) : (
          <>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {rankings.map((entry) => (
                <div
                  key={entry.rank}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    padding: '12px 16px',
                    background: entry.username === user?.username
                      ? 'rgba(6, 182, 212, 0.1)'
                      : 'rgba(255, 255, 255, 0.03)',
                    borderRadius: '12px',
                    border: entry.username === user?.username
                      ? '1px solid rgba(6, 182, 212, 0.3)'
                      : '1px solid transparent'
                  }}
                >
                  <div
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '8px',
                      background: getRarityColor(entry.rank),
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 'bold',
                      color: entry.rank <= 3 ? '#0f172a' : 'var(--text-primary)',
                      marginRight: '16px'
                    }}
                  >
                    {entry.rank}
                  </div>

                  <div style={{ flex: 1 }}>
                    <p className="font-medium">
                      {entry.username}
                      {entry.username === user?.username && (
                        <span className="text-cyan text-sm" style={{ marginLeft: '8px' }}>
                          (你)
                        </span>
                      )}
                    </p>
                    <p className="text-secondary text-sm">
                      {formatDate(entry.playedAt)}
                    </p>
                  </div>

                  <div className="text-xl font-bold text-fuchsia">
                    {entry.score}
                  </div>
                </div>
              ))}
            </div>

            {totalPages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'center', gap: '8px' }}>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={page === 1}
                  onClick={() => setPage(p => p - 1)}
                >
                  上一页
                </Button>
                <span className="text-secondary text-sm" style={{ display: 'flex', alignItems: 'center' }}>
                  {page} / {totalPages}
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={page === totalPages}
                  onClick={() => setPage(p => p + 1)}
                >
                  下一页
                </Button>
              </div>
            )}
          </>
        )}

        <Button variant="ghost" onClick={() => navigate('/game')}>
          返回游戏
        </Button>
      </Card>
    </div>
  );
};

export default RanklistPage;
