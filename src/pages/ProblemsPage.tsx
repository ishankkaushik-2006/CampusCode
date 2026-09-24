import { useState, useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AppHeader } from '../components/AppHeader'
import { MOCK_PROBLEMS } from '../data/mockData'

export function ProblemsPage() {
  const navigate = useNavigate()
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedDifficulty, setSelectedDifficulty] = useState<'All' | 'Easy' | 'Medium' | 'Hard'>('All')
  const [selectedCategory, setSelectedCategory] = useState<string>('All')

  const categories = useMemo(() => {
    const set = new Set<string>()
    MOCK_PROBLEMS.forEach((p) => set.add(p.category))
    return ['All', ...Array.from(set)]
  }, [])

  const filteredProblems = useMemo(() => {
    return MOCK_PROBLEMS.filter((p) => {
      const matchesSearch = p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.tags.some(t => t.toLowerCase().includes(searchTerm.toLowerCase()))
      const matchesDiff = selectedDifficulty === 'All' || p.difficulty === selectedDifficulty
      const matchesCat = selectedCategory === 'All' || p.category === selectedCategory
      return matchesSearch && matchesDiff && matchesCat
    })
  }, [searchTerm, selectedDifficulty, selectedCategory])

  return (
    <div style={{ background: 'var(--color-bg)', minHeight: '100vh', color: 'var(--color-text)' }}>
      <AppHeader activeTab="/problems" />

      <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '36px 24px 80px' }}>
        {/* Banner */}
        <div style={{
          background: 'radial-gradient(600px 200px at 0% 0%, rgba(34,211,238,0.1), transparent 70%), var(--color-surface)',
          border: '1px solid var(--color-border)',
          borderRadius: '16px',
          padding: '32px',
          marginBottom: '32px',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px',
        }}>
          <div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', fontWeight: 800, color: '#f8fafc', margin: '0 0 8px' }}>
              Problem Set 💻
            </h1>
            <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.92rem', color: 'var(--color-muted)', margin: 0, maxWidth: '540px' }}>
              Sharpen your Data Structures and Algorithms skills. Filter by difficulty, category, or search specific interview topics.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <div style={{ padding: '12px 18px', borderRadius: '10px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--color-border)', textAlign: 'center' }}>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', fontWeight: 700, color: 'var(--color-accent)' }}>1,280</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--color-muted)' }}>Total Problems</div>
            </div>
            <div style={{ padding: '12px 18px', borderRadius: '10px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--color-border)', textAlign: 'center' }}>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', fontWeight: 700, color: 'var(--color-green)' }}>142</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--color-muted)' }}>Solved by You</div>
            </div>
          </div>
        </div>

        {/* Filters Toolbar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '24px' }}>
          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
            {/* Search Input */}
            <div style={{ position: 'relative', flex: 1, minWidth: '280px' }}>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search problem title, topic, or tag..."
                style={{
                  width: '100%',
                  padding: '11px 16px 11px 38px',
                  borderRadius: '10px',
                  background: 'var(--color-surface)',
                  border: '1px solid var(--color-border)',
                  color: '#f8fafc',
                  fontFamily: 'var(--font-body)',
                  fontSize: '0.88rem',
                  outline: 'none',
                }}
              />
              <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', fontSize: '14px', color: 'var(--color-muted)' }}>
                🔍
              </span>
            </div>

            {/* Difficulty Tabs */}
            <div style={{ display: 'flex', background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: '10px', padding: '4px' }}>
              {(['All', 'Easy', 'Medium', 'Hard'] as const).map((diff) => {
                const isSel = selectedDifficulty === diff
                return (
                  <button
                    key={diff}
                    onClick={() => setSelectedDifficulty(diff)}
                    style={{
                      padding: '6px 16px',
                      borderRadius: '7px',
                      fontFamily: 'var(--font-display)',
                      fontSize: '0.82rem',
                      fontWeight: isSel ? 600 : 500,
                      color: isSel ? '#f8fafc' : 'var(--color-muted)',
                      background: isSel ? 'rgba(34,211,238,0.15)' : 'transparent',
                      border: 'none',
                      cursor: 'pointer',
                      transition: 'all 0.15s',
                    }}
                  >
                    {diff}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Category Filter Pills */}
          <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '4px' }}>
            {categories.map((cat) => {
              const isSel = selectedCategory === cat
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  style={{
                    padding: '5px 14px',
                    borderRadius: '20px',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '11px',
                    fontWeight: 500,
                    color: isSel ? 'var(--color-accent)' : 'var(--color-muted)',
                    background: isSel ? 'rgba(34,211,238,0.1)' : 'rgba(255,255,255,0.02)',
                    border: `1px solid ${isSel ? 'rgba(34,211,238,0.3)' : 'var(--color-border)'}`,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {cat}
                </button>
              )
            })}
          </div>
        </div>

        {/* Problems Table Container */}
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
                <th style={{ padding: '14px 20px', color: 'var(--color-muted)', fontFamily: 'var(--font-mono)', fontSize: '11px', textTransform: 'uppercase' }}>Title</th>
                <th style={{ padding: '14px 20px', color: 'var(--color-muted)', fontFamily: 'var(--font-mono)', fontSize: '11px', textTransform: 'uppercase' }}>Difficulty</th>
                <th style={{ padding: '14px 20px', color: 'var(--color-muted)', fontFamily: 'var(--font-mono)', fontSize: '11px', textTransform: 'uppercase' }}>Category & Tags</th>
                <th style={{ padding: '14px 20px', color: 'var(--color-muted)', fontFamily: 'var(--font-mono)', fontSize: '11px', textTransform: 'uppercase' }}>Acceptance</th>
                <th style={{ padding: '14px 20px', textAlign: 'right' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredProblems.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ padding: '40px', textAlign: 'center', color: 'var(--color-muted)' }}>
                    No problems match your filters. Try adjusting your search query.
                  </td>
                </tr>
              ) : (
                filteredProblems.map((prob) => {
                  const getDiffColor = (d: string) => d === 'Easy' ? '#4ade80' : d === 'Medium' ? '#fb923c' : '#f472b6'
                  const getDiffBg = (d: string) => d === 'Easy' ? 'rgba(74,222,128,0.1)' : d === 'Medium' ? 'rgba(251,146,60,0.1)' : 'rgba(244,114,182,0.1)'

                  return (
                    <tr
                      key={prob.id}
                      style={{ borderBottom: '1px solid var(--color-border)', transition: 'background 0.15s' }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.02)')}
                      onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                    >
                      {/* Status */}
                      <td style={{ padding: '16px 20px' }}>
                        {prob.solvedStatus === 'Solved' && <span style={{ color: 'var(--color-green)', fontFamily: 'var(--font-mono)', fontSize: '12px' }}>✓ Solved</span>}
                        {prob.solvedStatus === 'Attempted' && <span style={{ color: 'var(--color-orange)', fontFamily: 'var(--font-mono)', fontSize: '12px' }}>● Attempted</span>}
                        {prob.solvedStatus === 'Unsolved' && <span style={{ color: 'var(--color-muted)', fontFamily: 'var(--font-mono)', fontSize: '12px' }}>—</span>}
                      </td>

                      {/* Title */}
                      <td style={{ padding: '16px 20px' }}>
                        <Link
                          to={`/problems/${prob.id}`}
                          style={{
                            fontWeight: 600, color: '#f8fafc', textDecoration: 'none',
                            fontFamily: 'var(--font-display)', fontSize: '0.95rem',
                          }}
                        >
                          {prob.title}
                        </Link>
                      </td>

                      {/* Difficulty */}
                      <td style={{ padding: '16px 20px' }}>
                        <span style={{
                          fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: 600,
                          padding: '3px 9px', borderRadius: '5px',
                          color: getDiffColor(prob.difficulty),
                          background: getDiffBg(prob.difficulty),
                          border: `1px solid ${getDiffColor(prob.difficulty)}30`,
                        }}>
                          {prob.difficulty}
                        </span>
                      </td>

                      {/* Tags */}
                      <td style={{ padding: '16px 20px' }}>
                        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                          {prob.tags.map((t) => (
                            <span key={t} style={{
                              fontFamily: 'var(--font-mono)', fontSize: '11px',
                              padding: '2px 8px', borderRadius: '4px',
                              background: 'rgba(255,255,255,0.04)', color: 'var(--color-muted)',
                            }}>{t}</span>
                          ))}
                        </div>
                      </td>

                      {/* Acceptance */}
                      <td style={{ padding: '16px 20px', fontFamily: 'var(--font-mono)', fontSize: '0.85rem', color: 'var(--color-muted)' }}>
                        {prob.acceptance}
                      </td>

                      {/* Action */}
                      <td style={{ padding: '16px 20px', textAlign: 'right' }}>
                        <button
                          onClick={() => navigate(`/problems/${prob.id}`)}
                          style={{
                            fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: '0.82rem',
                            color: '#080c14', background: 'var(--color-accent)',
                            border: 'none', borderRadius: '6px', padding: '6px 14px', cursor: 'pointer',
                          }}
                        >
                          Solve ➔
                        </button>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  )
}
