import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { AppHeader } from '../components/AppHeader'
import { MOCK_CONTESTS, Contest } from '../data/mockData'

export function ContestDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [contest, setContest] = useState<Contest | null>(null)
  const [activeTab, setActiveTab] = useState<'problems' | 'scoreboard' | 'rules'>('problems')
  const [timeLeft, setTimeLeft] = useState(7140) // 1h 59m in seconds

  useEffect(() => {
    const found = MOCK_CONTESTS.find((c) => c.id === id) || MOCK_CONTESTS[0]
    setContest(found)
  }, [id])

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0))
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  if (!contest) return null

  const formatTimer = (seconds: number) => {
    const h = Math.floor(seconds / 3600)
    const m = Math.floor((seconds % 3600) / 60)
    const s = seconds % 60
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
  }

  return (
    <div style={{ background: 'var(--color-bg)', minHeight: '100vh', color: 'var(--color-text)' }}>
      <AppHeader activeTab="/contests" />

      <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '36px 24px 80px' }}>
        {/* Contest Header Banner */}
        <div style={{
          background: 'linear-gradient(135deg, rgba(251,146,60,0.12), rgba(34,211,238,0.08)), var(--color-surface)',
          border: '1px solid rgba(251,146,60,0.3)',
          borderRadius: '16px',
          padding: '32px',
          marginBottom: '28px',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px',
        }}>
          <div>
            <button
              onClick={() => navigate('/contests')}
              style={{
                background: 'transparent', border: 'none', color: 'var(--color-accent)',
                fontFamily: 'var(--font-body)', fontSize: '0.85rem', fontWeight: 500,
                cursor: 'pointer', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px',
              }}
            >
              ← Back to Contests
            </button>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', fontWeight: 800, color: '#f8fafc', margin: '0 0 6px' }}>
              {contest.title}
            </h1>
            <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.9rem', color: 'var(--color-muted)', margin: 0 }}>
              {contest.description}
            </p>
          </div>

          <div style={{
            background: '#080c14', border: '1px solid var(--color-border)',
            borderRadius: '12px', padding: '16px 24px', textAlign: 'center',
          }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--color-muted)', textTransform: 'uppercase', marginBottom: '4px' }}>
              Time Remaining
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.8rem', fontWeight: 800, color: 'var(--color-orange)' }}>
              {formatTimer(timeLeft)}
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div style={{ display: 'flex', gap: '12px', borderBottom: '1px solid var(--color-border)', marginBottom: '24px' }}>
          {[
            { id: 'problems', label: 'Contest Problems' },
            { id: 'scoreboard', label: 'Live Scoreboard' },
            { id: 'rules', label: 'Rules & Scoring' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              style={{
                padding: '10px 20px',
                fontFamily: 'var(--font-display)',
                fontSize: '0.9rem',
                fontWeight: activeTab === tab.id ? 700 : 500,
                color: activeTab === tab.id ? 'var(--color-accent)' : 'var(--color-muted)',
                background: 'transparent',
                border: 'none',
                borderBottom: `2px solid ${activeTab === tab.id ? 'var(--color-accent)' : 'transparent'}`,
                cursor: 'pointer',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Problems Tab */}
        {activeTab === 'problems' && (
          <div style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: '14px', overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.88rem' }}>
              <thead>
                <tr style={{ background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid var(--color-border)' }}>
                  <th style={{ padding: '14px 20px', color: 'var(--color-muted)', fontFamily: 'var(--font-mono)', fontSize: '11px' }}>#</th>
                  <th style={{ padding: '14px 20px', color: 'var(--color-muted)', fontFamily: 'var(--font-mono)', fontSize: '11px' }}>Title</th>
                  <th style={{ padding: '14px 20px', color: 'var(--color-muted)', fontFamily: 'var(--font-mono)', fontSize: '11px' }}>Difficulty</th>
                  <th style={{ padding: '14px 20px', color: 'var(--color-muted)', fontFamily: 'var(--font-mono)', fontSize: '11px' }}>Points</th>
                  <th style={{ padding: '14px 20px', textAlign: 'right' }}>Solve</th>
                </tr>
              </thead>
              <tbody>
                {contest.problems.map((prob, idx) => (
                  <tr key={prob.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <td style={{ padding: '16px 20px', fontFamily: 'var(--font-mono)', color: 'var(--color-muted)' }}>
                      {String.fromCharCode(65 + idx)}
                    </td>
                    <td style={{ padding: '16px 20px', fontWeight: 600, color: '#f8fafc', fontFamily: 'var(--font-display)' }}>
                      {prob.title}
                    </td>
                    <td style={{ padding: '16px 20px' }}>
                      <span style={{
                        fontFamily: 'var(--font-mono)', fontSize: '11px', padding: '3px 8px', borderRadius: '4px',
                        color: prob.difficulty === 'Easy' ? '#4ade80' : prob.difficulty === 'Medium' ? '#fb923c' : '#f472b6',
                        background: 'rgba(255,255,255,0.04)',
                      }}>
                        {prob.difficulty}
                      </span>
                    </td>
                    <td style={{ padding: '16px 20px', fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--color-accent)' }}>
                      {prob.points} pts
                    </td>
                    <td style={{ padding: '16px 20px', textAlign: 'right' }}>
                      <button
                        onClick={() => navigate(`/problems/${prob.id}`)}
                        style={{
                          fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: '0.82rem',
                          color: '#080c14', background: 'var(--color-accent)',
                          border: 'none', borderRadius: '6px', padding: '6px 14px', cursor: 'pointer',
                        }}
                      >
                        Solve Challenge →
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Scoreboard Tab */}
        {activeTab === 'scoreboard' && (
          <div style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: '14px', padding: '24px' }}>
            <h3 style={{ fontFamily: 'var(--font-display)', color: '#f8fafc', marginBottom: '16px' }}>Live Leaderboard</h3>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.88rem', color: 'var(--color-muted)' }}>
              Leaderboard updates automatically as submissions are evaluated.
            </div>
          </div>
        )}

        {/* Rules Tab */}
        {activeTab === 'rules' && (
          <div style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: '14px', padding: '28px', lineHeight: 1.7 }}>
            <h3 style={{ fontFamily: 'var(--font-display)', color: '#f8fafc', marginBottom: '12px' }}>Contest Guidelines</h3>
            <ul style={{ paddingLeft: '20px', fontFamily: 'var(--font-body)', fontSize: '0.9rem', color: 'var(--color-muted)' }}>
              <li>Submissions are evaluated automatically against secret test cases.</li>
              <li>Each incorrect submission incurs a 10-minute penalty.</li>
              <li>Plagiarism or code sharing results in immediate disqualification.</li>
            </ul>
          </div>
        )}
      </main>
    </div>
  )
}
