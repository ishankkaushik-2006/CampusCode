import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AppHeader } from '../components/AppHeader'
import { MOCK_CONTESTS } from '../data/mockData'

export function ContestsPage() {
  const navigate = useNavigate()
  const [filterTab, setFilterTab] = useState<'All' | 'Active' | 'Upcoming' | 'Past'>('All')

  const filteredContests = MOCK_CONTESTS.filter((c) => filterTab === 'All' || c.status === filterTab)

  return (
    <div style={{ background: 'var(--color-bg)', minHeight: '100vh', color: 'var(--color-text)' }}>
      <AppHeader activeTab="/contests" />

      <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '36px 24px 80px' }}>
        {/* Banner */}
        <div style={{
          background: 'radial-gradient(600px 200px at 0% 0%, rgba(251,146,60,0.12), transparent 70%), var(--color-surface)',
          border: '1px solid var(--color-border)',
          borderRadius: '16px',
          padding: '32px',
          marginBottom: '32px',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px',
        }}>
          <div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', fontWeight: 800, color: '#f8fafc', margin: '0 0 8px' }}>
              Coding Contests 🏆
            </h1>
            <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.92rem', color: 'var(--color-muted)', margin: 0, maxWidth: '540px' }}>
              Test your speed, accuracy, and algorithmic ranking in timed college leagues and open programming contests.
            </p>
          </div>

          <div style={{ display: 'flex', background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: '10px', padding: '4px' }}>
            {(['All', 'Active', 'Upcoming', 'Past'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setFilterTab(tab)}
                style={{
                  padding: '6px 16px', borderRadius: '7px',
                  fontFamily: 'var(--font-display)', fontSize: '0.82rem',
                  fontWeight: filterTab === tab ? 600 : 500,
                  color: filterTab === tab ? '#f8fafc' : 'var(--color-muted)',
                  background: filterTab === tab ? 'rgba(251,146,60,0.15)' : 'transparent',
                  border: 'none', cursor: 'pointer',
                }}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Contests Cards Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '24px' }}>
          {filteredContests.map((contest) => {
            const isLive = contest.status === 'Active'
            const isUp = contest.status === 'Upcoming'

            return (
              <div
                key={contest.id}
                style={{
                  background: 'var(--color-surface)',
                  border: `1px solid ${isLive ? 'rgba(251,146,60,0.4)' : 'var(--color-border)'}`,
                  borderRadius: '14px',
                  padding: '28px',
                  display: 'flex', flexDirection: 'column', gap: '16px',
                  boxShadow: isLive ? '0 12px 32px rgba(251,146,60,0.1)' : 'none',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{
                    fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: 700,
                    padding: '4px 10px', borderRadius: '20px',
                    color: isLive ? '#fb923c' : isUp ? '#22d3ee' : 'var(--color-muted)',
                    background: isLive ? 'rgba(251,146,60,0.15)' : isUp ? 'rgba(34,211,238,0.12)' : 'rgba(255,255,255,0.04)',
                    border: `1px solid ${isLive ? 'rgba(251,146,60,0.3)' : isUp ? 'rgba(34,211,238,0.3)' : 'var(--color-border)'}`,
                  }}>
                    {isLive ? '🔴 LIVE NOW' : isUp ? '📅 UPCOMING' : '⏹️ COMPLETED'}
                  </span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--color-muted)' }}>
                    ⏱️ {contest.duration}
                  </span>
                </div>

                <div>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 700, color: '#f8fafc', margin: '0 0 8px' }}>
                    {contest.title}
                  </h3>
                  <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.88rem', color: 'var(--color-muted)', lineHeight: 1.6, margin: 0 }}>
                    {contest.description}
                  </p>
                </div>

                <div style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  padding: '12px 14px', background: 'rgba(255,255,255,0.02)',
                  borderRadius: '8px', border: '1px solid var(--color-border)',
                  fontFamily: 'var(--font-mono)', fontSize: '0.82rem',
                }}>
                  <div><strong style={{ color: 'var(--color-accent)' }}>{contest.problemsCount}</strong> Problems</div>
                  <div><strong style={{ color: '#f8fafc' }}>{contest.participantsCount}</strong> Registered</div>
                </div>

                <button
                  onClick={() => navigate(`/contests/${contest.id}`)}
                  style={{
                    marginTop: '4px',
                    width: '100%', padding: '12px',
                    borderRadius: '8px',
                    background: isLive ? 'var(--color-orange)' : 'var(--color-surface2)',
                    color: isLive ? '#080c14' : '#f8fafc',
                    border: `1px solid ${isLive ? 'transparent' : 'var(--color-border)'}`,
                    fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.9rem',
                    cursor: 'pointer',
                  }}
                >
                  {isLive ? 'Enter Contest Room →' : isUp ? 'Register / Details →' : 'View Leaderboard & Problems →'}
                </button>
              </div>
            )
          })}
        </div>
      </main>
    </div>
  )
}
