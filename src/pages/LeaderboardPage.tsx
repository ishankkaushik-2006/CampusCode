import { useState } from 'react'
import { AppHeader } from '../components/AppHeader'
import { MOCK_LEADERBOARD } from '../data/mockData'

export function LeaderboardPage() {
  const [filterCollege, setFilterCollege] = useState<'All' | 'My College'>('All')

  return (
    <div style={{ background: 'var(--color-bg)', minHeight: '100vh', color: 'var(--color-text)' }}>
      <AppHeader activeTab="/leaderboard" />

      <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '36px 24px 80px' }}>
        {/* Banner */}
        <div style={{
          background: 'radial-gradient(600px 200px at 0% 0%, rgba(34,211,238,0.12), transparent 70%), var(--color-surface)',
          border: '1px solid var(--color-border)',
          borderRadius: '16px',
          padding: '32px',
          marginBottom: '32px',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px',
        }}>
          <div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', fontWeight: 800, color: '#f8fafc', margin: '0 0 8px' }}>
              Global Leaderboard 🔥
            </h1>
            <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.92rem', color: 'var(--color-muted)', margin: 0 }}>
              Recognizing top student coders, college champions, and algorithmic problem solvers nationwide.
            </p>
          </div>

          <div style={{ display: 'flex', background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: '10px', padding: '4px' }}>
            {(['All', 'My College'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setFilterCollege(tab)}
                style={{
                  padding: '6px 16px', borderRadius: '7px',
                  fontFamily: 'var(--font-display)', fontSize: '0.82rem',
                  fontWeight: filterCollege === tab ? 600 : 500,
                  color: filterCollege === tab ? '#f8fafc' : 'var(--color-muted)',
                  background: filterCollege === tab ? 'rgba(34,211,238,0.15)' : 'transparent',
                  border: 'none', cursor: 'pointer',
                }}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Top 3 Podium Showcase */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '32px' }}>
          {[MOCK_LEADERBOARD[1], MOCK_LEADERBOARD[0], MOCK_LEADERBOARD[2]].map((user, idx) => {
            if (!user) return null
            const isFirst = user.rank === 1
            const badgeColor = user.rank === 1 ? '#f59e0b' : user.rank === 2 ? '#94a3b8' : '#b45309'

            return (
              <div
                key={user.rank}
                style={{
                  background: 'var(--color-surface)',
                  border: `1px solid ${isFirst ? 'rgba(245,158,11,0.4)' : 'var(--color-border)'}`,
                  borderRadius: '16px',
                  padding: '24px',
                  textAlign: 'center',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px',
                  boxShadow: isFirst ? '0 12px 32px rgba(245,158,11,0.1)' : 'none',
                  transform: isFirst ? 'scale(1.04)' : 'none',
                }}
              >
                <div style={{
                  fontSize: '2rem', width: '56px', height: '56px', borderRadius: '50%',
                  background: `${badgeColor}20`, border: `2px solid ${badgeColor}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontFamily: 'var(--font-mono)', fontWeight: 800, color: badgeColor,
                }}>
                  {user.avatar}
                </div>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.2rem', color: '#f8fafc' }}>
                  {user.name}
                </div>
                <div style={{ fontFamily: 'var(--font-body)', fontSize: '0.82rem', color: 'var(--color-muted)' }}>
                  {user.college}
                </div>
                <div style={{
                  fontFamily: 'var(--font-mono)', fontSize: '1.1rem', fontWeight: 800,
                  color: 'var(--color-accent)', marginTop: '4px',
                }}>
                  {user.score} XP
                </div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--color-green)' }}>
                  ✓ {user.problemsSolved} Problems Solved
                </div>
              </div>
            )
          })}
        </div>

        {/* Full Rankings Table */}
        <div style={{
          background: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
          borderRadius: '14px',
          overflow: 'hidden',
        }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.88rem' }}>
            <thead>
              <tr style={{ background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid var(--color-border)' }}>
                <th style={{ padding: '14px 20px', color: 'var(--color-muted)', fontFamily: 'var(--font-mono)', fontSize: '11px' }}>Rank</th>
                <th style={{ padding: '14px 20px', color: 'var(--color-muted)', fontFamily: 'var(--font-mono)', fontSize: '11px' }}>Student</th>
                <th style={{ padding: '14px 20px', color: 'var(--color-muted)', fontFamily: 'var(--font-mono)', fontSize: '11px' }}>College / Institute</th>
                <th style={{ padding: '14px 20px', color: 'var(--color-muted)', fontFamily: 'var(--font-mono)', fontSize: '11px' }}>Problems Solved</th>
                <th style={{ padding: '14px 20px', color: 'var(--color-muted)', fontFamily: 'var(--font-mono)', fontSize: '11px' }}>Contest Rating</th>
                <th style={{ padding: '14px 20px', color: 'var(--color-muted)', fontFamily: 'var(--font-mono)', fontSize: '11px', textAlign: 'right' }}>Total XP</th>
              </tr>
            </thead>
            <tbody>
              {MOCK_LEADERBOARD.map((user) => {
                const isYou = user.name.includes('(You)')
                return (
                  <tr
                    key={user.rank}
                    style={{
                      borderBottom: '1px solid var(--color-border)',
                      background: isYou ? 'rgba(34,211,238,0.08)' : 'transparent',
                    }}
                  >
                    <td style={{ padding: '16px 20px', fontFamily: 'var(--font-mono)', fontWeight: 700, color: isYou ? 'var(--color-accent)' : '#f8fafc' }}>
                      #{user.rank}
                    </td>
                    <td style={{ padding: '16px 20px', fontWeight: 600, color: isYou ? 'var(--color-accent)' : '#f8fafc', fontFamily: 'var(--font-display)' }}>
                      {user.name}
                    </td>
                    <td style={{ padding: '16px 20px', color: 'var(--color-muted)', fontFamily: 'var(--font-body)', fontSize: '0.85rem' }}>
                      {user.college}
                    </td>
                    <td style={{ padding: '16px 20px', fontFamily: 'var(--font-mono)', color: 'var(--color-green)' }}>
                      {user.problemsSolved}
                    </td>
                    <td style={{ padding: '16px 20px', fontFamily: 'var(--font-mono)', color: 'var(--color-muted)' }}>
                      {user.rating}
                    </td>
                    <td style={{ padding: '16px 20px', fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--color-accent)', textAlign: 'right' }}>
                      {user.score} XP
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  )
}
