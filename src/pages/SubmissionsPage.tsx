import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AppHeader } from '../components/AppHeader'
import { MOCK_SUBMISSIONS, Submission } from '../data/mockData'

export function SubmissionsPage() {
  const [selectedSub, setSelectedSub] = useState<Submission | null>(null)

  return (
    <div style={{ background: 'var(--color-bg)', minHeight: '100vh', color: 'var(--color-text)' }}>
      <AppHeader activeTab="/submissions" />

      <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '36px 24px 80px' }}>
        {/* Banner */}
        <div style={{
          background: 'radial-gradient(600px 200px at 0% 0%, rgba(167,139,250,0.1), transparent 70%), var(--color-surface)',
          border: '1px solid var(--color-border)',
          borderRadius: '16px',
          padding: '32px',
          marginBottom: '32px',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px',
        }}>
          <div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', fontWeight: 800, color: '#f8fafc', margin: '0 0 8px' }}>
              Submissions History 📝
            </h1>
            <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.92rem', color: 'var(--color-muted)', margin: 0 }}>
              Track all your code submissions, execution runtimes, memory footprints, and evaluation results.
            </p>
          </div>
        </div>

        {/* Submissions Table */}
        <div style={{
          background: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
          borderRadius: '14px',
          overflow: 'hidden',
        }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.88rem' }}>
            <thead>
              <tr style={{ background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid var(--color-border)' }}>
                <th style={{ padding: '14px 20px', color: 'var(--color-muted)', fontFamily: 'var(--font-mono)', fontSize: '11px', textTransform: 'uppercase' }}>Status</th>
                <th style={{ padding: '14px 20px', color: 'var(--color-muted)', fontFamily: 'var(--font-mono)', fontSize: '11px', textTransform: 'uppercase' }}>Problem</th>
                <th style={{ padding: '14px 20px', color: 'var(--color-muted)', fontFamily: 'var(--font-mono)', fontSize: '11px', textTransform: 'uppercase' }}>Language</th>
                <th style={{ padding: '14px 20px', color: 'var(--color-muted)', fontFamily: 'var(--font-mono)', fontSize: '11px', textTransform: 'uppercase' }}>Runtime</th>
                <th style={{ padding: '14px 20px', color: 'var(--color-muted)', fontFamily: 'var(--font-mono)', fontSize: '11px', textTransform: 'uppercase' }}>Memory</th>
                <th style={{ padding: '14px 20px', color: 'var(--color-muted)', fontFamily: 'var(--font-mono)', fontSize: '11px', textTransform: 'uppercase' }}>Submitted At</th>
                <th style={{ padding: '14px 20px', textAlign: 'right' }}>Code</th>
              </tr>
            </thead>
            <tbody>
              {MOCK_SUBMISSIONS.map((sub) => {
                const isAc = sub.status === 'Accepted'
                const isWa = sub.status === 'Wrong Answer'
                return (
                  <tr
                    key={sub.id}
                    style={{ borderBottom: '1px solid var(--color-border)', transition: 'background 0.15s' }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.02)')}
                    onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                  >
                    <td style={{ padding: '16px 20px' }}>
                      <span style={{
                        fontFamily: 'var(--font-mono)', fontSize: '11.5px', fontWeight: 600,
                        padding: '4px 10px', borderRadius: '6px',
                        color: isAc ? '#4ade80' : isWa ? '#f87171' : '#fb923c',
                        background: isAc ? 'rgba(74,222,128,0.1)' : isWa ? 'rgba(248,113,113,0.1)' : 'rgba(251,146,60,0.1)',
                        border: `1px solid ${isAc ? 'rgba(74,222,128,0.3)' : isWa ? 'rgba(248,113,113,0.3)' : 'rgba(251,146,60,0.3)'}`,
                      }}>
                        {isAc ? '✓ Accepted' : isWa ? '✗ Wrong Answer' : '⏱️ TLE'}
                      </span>
                    </td>
                    <td style={{ padding: '16px 20px' }}>
                      <Link
                        to={`/problems/${sub.problemId}`}
                        style={{ fontWeight: 600, color: '#f8fafc', textDecoration: 'none', fontFamily: 'var(--font-display)' }}
                      >
                        {sub.problemTitle}
                      </Link>
                    </td>
                    <td style={{ padding: '16px 20px', fontFamily: 'var(--font-mono)', fontSize: '0.85rem' }}>
                      {sub.language}
                    </td>
                    <td style={{ padding: '16px 20px', fontFamily: 'var(--font-mono)', fontSize: '0.85rem', color: 'var(--color-muted)' }}>
                      {sub.runtime}
                    </td>
                    <td style={{ padding: '16px 20px', fontFamily: 'var(--font-mono)', fontSize: '0.85rem', color: 'var(--color-muted)' }}>
                      {sub.memory}
                    </td>
                    <td style={{ padding: '16px 20px', fontFamily: 'var(--font-mono)', fontSize: '0.82rem', color: 'var(--color-muted)' }}>
                      {sub.submittedAt}
                    </td>
                    <td style={{ padding: '16px 20px', textAlign: 'right' }}>
                      <button
                        onClick={() => setSelectedSub(sub)}
                        style={{
                          background: 'transparent', border: '1px solid var(--color-border)',
                          color: 'var(--color-accent)', borderRadius: '6px', padding: '5px 12px',
                          fontFamily: 'var(--font-display)', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer',
                        }}
                      >
                        View Code
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {/* Code Inspection Modal */}
        {selectedSub && (
          <div style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)',
            zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px',
          }}>
            <div style={{
              background: 'var(--color-surface)', border: '1px solid var(--color-border)',
              borderRadius: '16px', maxWidth: '640px', width: '100%', overflow: 'hidden',
              boxShadow: '0 24px 64px rgba(0,0,0,0.8)',
            }}>
              <div style={{
                padding: '16px 20px', borderBottom: '1px solid var(--color-border)',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              }}>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', fontWeight: 700, margin: 0, color: '#f8fafc' }}>
                  Submission: {selectedSub.problemTitle}
                </h3>
                <button
                  onClick={() => setSelectedSub(null)}
                  style={{ background: 'transparent', border: 'none', color: 'var(--color-muted)', fontSize: '1.2rem', cursor: 'pointer' }}
                >
                  ✕
                </button>
              </div>
              <div style={{ padding: '20px' }}>
                <pre style={{
                  background: '#080c14', padding: '16px', borderRadius: '8px',
                  fontFamily: 'var(--font-mono)', fontSize: '0.85rem', color: '#e2e8f0',
                  overflowX: 'auto', maxHeight: '340px', lineHeight: 1.6, margin: 0,
                }}>
                  {selectedSub.code}
                </pre>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
