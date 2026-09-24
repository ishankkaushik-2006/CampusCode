import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

export function DashboardPage() {
  const navigate = useNavigate()
  const [activeNav, setActiveNav] = useState('dashboard')
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)

  const handleLogout = () => {
    navigate('/')
  }

  return (
    <div className="dash-app">
      {/* Mobile Sidebar Overlay */}
      <div
        className={`sidebar-overlay ${mobileDrawerOpen ? 'open' : ''}`}
        onClick={() => setMobileDrawerOpen(false)}
      />

      {/* Sidebar Navigation */}
      <aside className={`dash-sidebar ${mobileDrawerOpen ? 'drawer-open' : ''}`}>
        <div className="sidebar-header">
          <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div className="logo-mark">⚡</div>
            <span style={{ fontFamily: 'var(--display)', fontWeight: 700, fontSize: '18px', color: '#f8fafc' }}>
              Campus<span style={{ color: 'var(--cyan)' }}>Code</span>
            </span>
          </Link>
        </div>

        <nav className="sidebar-nav">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: '📊', path: '/dashboard' },
            { id: 'problems', label: 'Problem Set', icon: '💻', path: '/problems' },
            { id: 'contests', label: 'Live Contests', icon: '🏆', path: '/contests' },
            { id: 'submissions', label: 'Submissions', icon: '📝', path: '/submissions' },
            { id: 'leaderboard', label: 'Leaderboard', icon: '🔥', path: '/leaderboard' },
          ].map((item) => (
            <div
              key={item.id}
              className={`nav-item ${activeNav === item.id ? 'active' : ''}`}
              onClick={() => {
                setActiveNav(item.id)
                setMobileDrawerOpen(false)
                navigate(item.path)
              }}
            >
              <span className="nav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button
            onClick={handleLogout}
            className="btn btn-ghost btn-full"
            style={{ fontSize: '13.5px', justifyContent: 'flex-start' }}
          >
            <span>🚪</span>
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Dashboard */}
      <main className="dash-main">
        {/* Topbar Header */}
        <header className="dash-topbar">
          <div className="topbar-left">
            <button
              className="mobile-menu-btn"
              onClick={() => setMobileDrawerOpen(!mobileDrawerOpen)}
            >
              ☰
            </button>
            <div className="search-box">
              <span className="search-icon">🔍</span>
              <input
                type="text"
                className="search-input"
                placeholder="Search problems, topics, or tags..."
                onKeyDown={(e) => {
                  if (e.key === 'Enter') navigate('/problems')
                }}
              />
              <span className="search-shortcut">Ctrl K</span>
            </div>
          </div>

          <div className="topbar-right">
            {/* Notification Bell */}
            <div className="notif-wrapper">
              <button className="icon-btn" onClick={() => setNotifOpen(!notifOpen)}>
                🔔
                <span className="unread-dot" />
              </button>
              <div className={`notif-popover ${notifOpen ? 'open' : ''}`}>
                <div className="notif-header">
                  <span>Notifications</span>
                  <span style={{ fontSize: '11px', color: 'var(--cyan-soft)', cursor: 'pointer' }}>Mark read</span>
                </div>
                <div className="notif-list">
                  <div className="notif-item unread" onClick={() => navigate('/contests/contest-1')} style={{ cursor: 'pointer' }}>
                    <div className="notif-title">Weekly Coding Contest #42 starts in 2 hours!</div>
                    <div className="notif-time">10 mins ago</div>
                  </div>
                  <div className="notif-item" onClick={() => navigate('/problems/1')} style={{ cursor: 'pointer' }}>
                    <div className="notif-title">Solution accepted for Two Sum!</div>
                    <div className="notif-time">Yesterday</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Profile Dropdown */}
            <div className="profile-wrapper">
              <button className="profile-btn" onClick={() => setProfileOpen(!profileOpen)}>
                <div className="avatar">AR</div>
                <span className="profile-name">Alex Rivers</span>
                <span style={{ fontSize: '10px', color: 'var(--text-dim)' }}>▼</span>
              </button>
              <div className={`profile-dropdown ${profileOpen ? 'open' : ''}`}>
                <div className="dropdown-item" onClick={() => navigate('/dashboard')}>📊 Dashboard</div>
                <div className="dropdown-item" onClick={() => navigate('/submissions')}>📝 Submissions</div>
                <div className="dropdown-item" onClick={handleLogout} style={{ color: 'var(--red)' }}>🚪 Sign Out</div>
              </div>
            </div>
          </div>
        </header>

        {/* Dashboard Body */}
        <div className="dash-content">
          {/* Welcome Banner */}
          <div className="welcome-card">
            <div className="welcome-text">
              <h1>Welcome back, Alex! 👋</h1>
              <p>You've solved <strong>142 problems</strong> and hold a <strong>12-day streak</strong>. Keep pushing!</p>
            </div>
            <div className="welcome-ctas">
              <button className="btn btn-primary" onClick={() => navigate('/problems')}>
                <span>▶ Continue Practice</span>
              </button>
              <button className="btn btn-ghost" onClick={() => navigate('/contests')}>
                <span>🏆 Join Contest</span>
              </button>
            </div>
          </div>

          {/* Quick Stats Grid */}
          <div className="stats-grid-5">
            <div className="stat-card" onClick={() => navigate('/problems')} style={{ cursor: 'pointer' }}>
              <div className="stat-icon">🎯</div>
              <div className="stat-val">142 / 1200</div>
              <div className="stat-lbl">Problems Solved</div>
              <div className="stat-sub">+6 this week</div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">🔥</div>
              <div className="stat-val">12 Days</div>
              <div className="stat-lbl">Current Streak</div>
              <div className="stat-sub">Personal Best!</div>
            </div>
            <div className="stat-card" onClick={() => navigate('/leaderboard')} style={{ cursor: 'pointer' }}>
              <div className="stat-icon">🏆</div>
              <div className="stat-val">Rank #42</div>
              <div className="stat-lbl">College Rank</div>
              <div className="stat-sub">Top 5% Student</div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">⚡</div>
              <div className="stat-val">1,840 XP</div>
              <div className="stat-lbl">Total Experience</div>
              <div className="stat-sub">Level 8 Coder</div>
            </div>
            <div className="stat-card" onClick={() => navigate('/submissions')} style={{ cursor: 'pointer' }}>
              <div className="stat-icon">📊</div>
              <div className="stat-val">74.2%</div>
              <div className="stat-lbl">Accuracy Rate</div>
              <div className="stat-sub">189 Submissions</div>
            </div>
          </div>

          {/* Main Two Column Layout */}
          <div className="dash-two-col">
            {/* Left Main Column */}
            <div className="dash-column">
              {/* Daily Challenge Card */}
              <div className="daily-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="xp-badge">⚡ DAILY CHALLENGE · +50 XP</span>
                  <span style={{ fontFamily: 'var(--mono)', fontSize: '12px', color: 'var(--text-dim)' }}>Expires in 6h 24m</span>
                </div>
                <div>
                  <h3 style={{ fontFamily: 'var(--display)', fontSize: '18px', fontWeight: 700, margin: '6px 0' }}>
                    Lowest Common Ancestor of a Binary Search Tree
                  </h3>
                  <p style={{ fontSize: '13.5px', color: 'var(--text-dim)', margin: 0 }}>
                    Given a binary search tree (BST), find the lowest common ancestor (LCA) node of two given nodes in the BST.
                  </p>
                </div>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginTop: '4px' }}>
                  <span className="difficulty-tag" style={{ background: 'rgba(245,158,11,0.12)', color: 'var(--orange)', borderColor: 'rgba(245,158,11,0.3)' }}>
                    ● Medium
                  </span>
                  <span style={{ fontSize: '12px', color: 'var(--text-dimmer)', fontFamily: 'var(--mono)' }}>Tree · Depth-First Search</span>
                  <button
                    className="btn btn-primary"
                    onClick={() => navigate('/problems/4')}
                    style={{ marginLeft: 'auto', padding: '8px 18px', fontSize: '13px' }}
                  >
                    Solve Now →
                  </button>
                </div>
              </div>

              {/* Recommended Problems */}
              <div className="widget-card">
                <div className="widget-header">
                  <div className="widget-title">
                    <span>💻 Recommended for You</span>
                  </div>
                  <span className="widget-link" style={{ cursor: 'pointer' }} onClick={() => navigate('/problems')}>
                    View All Problems →
                  </span>
                </div>

                <div className="probs-grid">
                  {[
                    { id: '2', title: 'Reverse Linked List', diff: 'Easy', color: 'var(--green)', bg: 'rgba(52,211,153,0.12)', tags: ['Linked List', 'Two Pointers'], acc: '72.4%' },
                    { id: '3', title: 'Container With Most Water', diff: 'Medium', color: 'var(--orange)', bg: 'rgba(245,158,11,0.12)', tags: ['Array', 'Greedy'], acc: '54.1%' },
                    { id: '1', title: 'Two Sum', diff: 'Easy', color: 'var(--green)', bg: 'rgba(52,211,153,0.12)', tags: ['Hash Table', 'Array'], acc: '74.2%' },
                    { id: '5', title: 'Word Break II', diff: 'Hard', color: 'var(--pink)', bg: 'rgba(232,118,198,0.12)', tags: ['Dynamic Programming', 'Trie'], acc: '38.2%' },
                  ].map((p) => (
                    <div key={p.id} className="prob-card" onClick={() => navigate(`/problems/${p.id}`)} style={{ cursor: 'pointer' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div className="prob-title">{p.title}</div>
                        <span className="difficulty-tag" style={{ background: p.bg, color: p.color, borderColor: p.color + '40' }}>
                          {p.diff}
                        </span>
                      </div>
                      <div className="prob-tags">
                        {p.tags.map((t) => (
                          <span key={t} className="prob-tag">{t}</span>
                        ))}
                      </div>
                      <div className="prob-footer">
                        <span>Accuracy: {p.acc}</span>
                        <span style={{ color: 'var(--cyan-soft)', fontWeight: 600 }}>Solve ➔</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent Submissions Table */}
              <div className="widget-card">
                <div className="widget-header">
                  <div className="widget-title">
                    <span>📝 Recent Submissions</span>
                  </div>
                  <span className="widget-link" style={{ cursor: 'pointer' }} onClick={() => navigate('/submissions')}>
                    View History →
                  </span>
                </div>

                <div className="sub-table-wrapper">
                  <table className="sub-table">
                    <thead>
                      <tr>
                        <th>Status</th>
                        <th>Problem</th>
                        <th>Language</th>
                        <th>Runtime</th>
                        <th>Time</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr onClick={() => navigate('/problems/1')} style={{ cursor: 'pointer' }}>
                        <td><span className="status-badge badge-ac">✓ Accepted</span></td>
                        <td style={{ fontWeight: 600, color: 'var(--text)' }}>Two Sum</td>
                        <td style={{ fontFamily: 'var(--mono)' }}>C++ 17</td>
                        <td style={{ fontFamily: 'var(--mono)' }}>4ms</td>
                        <td>2 hours ago</td>
                      </tr>
                      <tr onClick={() => navigate('/problems/3')} style={{ cursor: 'pointer' }}>
                        <td><span className="status-badge badge-wa">✗ Wrong Answer</span></td>
                        <td style={{ fontWeight: 600, color: 'var(--text)' }}>Container With Most Water</td>
                        <td style={{ fontFamily: 'var(--mono)' }}>Python 3</td>
                        <td style={{ fontFamily: 'var(--mono)' }}>—</td>
                        <td>5 hours ago</td>
                      </tr>
                      <tr onClick={() => navigate('/problems/2')} style={{ cursor: 'pointer' }}>
                        <td><span className="status-badge badge-ac">✓ Accepted</span></td>
                        <td style={{ fontWeight: 600, color: 'var(--text)' }}>Reverse Linked List</td>
                        <td style={{ fontFamily: 'var(--mono)' }}>Java 21</td>
                        <td style={{ fontFamily: 'var(--mono)' }}>0ms</td>
                        <td>1 day ago</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Right Side Column */}
            <div className="dash-column">
              {/* Topic Progress Breakdown */}
              <div className="widget-card">
                <div className="widget-header">
                  <div className="widget-title">
                    <span>📈 DSA Mastery Progress</span>
                  </div>
                </div>

                <div className="progress-group">
                  <div className="progress-item">
                    <div className="progress-header">
                      <span>Easy Problems</span>
                      <span style={{ color: 'var(--green)' }}>78 / 100</span>
                    </div>
                    <div className="progress-track">
                      <div className="progress-fill easy" style={{ width: '78%' }} />
                    </div>
                  </div>

                  <div className="progress-item">
                    <div className="progress-header">
                      <span>Medium Problems</span>
                      <span style={{ color: 'var(--orange)' }}>54 / 150</span>
                    </div>
                    <div className="progress-track">
                      <div className="progress-fill medium" style={{ width: '36%' }} />
                    </div>
                  </div>

                  <div className="progress-item">
                    <div className="progress-header">
                      <span>Hard Problems</span>
                      <span style={{ color: 'var(--pink)' }}>10 / 50</span>
                    </div>
                    <div className="progress-track">
                      <div className="progress-fill hard" style={{ width: '20%' }} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Leaderboard Preview Widget */}
              <div className="widget-card">
                <div className="widget-header">
                  <div className="widget-title">
                    <span>🏆 College Leaderboard</span>
                  </div>
                  <span className="widget-link" style={{ cursor: 'pointer' }} onClick={() => navigate('/leaderboard')}>
                    Full Board →
                  </span>
                </div>

                <div className="leader-list">
                  {[
                    { rank: '🥇', name: 'Rohan Sharma', score: '3,450 XP' },
                    { rank: '🥈', name: 'Priya Verma', score: '3,120 XP' },
                    { rank: '🥉', name: 'Karan Patel', score: '2,980 XP' },
                    { rank: '#42', name: 'Alex Rivers (You)', score: '1,840 XP', highlight: true },
                  ].map((l, i) => (
                    <div key={i} className={`leader-row ${l.highlight ? 'highlight' : ''}`} onClick={() => navigate('/leaderboard')} style={{ cursor: 'pointer' }}>
                      <span className="rank-badge">{l.rank}</span>
                      <span style={{ flex: 1 }}>{l.name}</span>
                      <span style={{ fontFamily: 'var(--mono)', fontSize: '12px' }}>{l.score}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Achievements Grid */}
              <div className="widget-card">
                <div className="widget-header">
                  <div className="widget-title">
                    <span>🎖️ Badges Unlocked</span>
                  </div>
                </div>

                <div className="achieve-grid">
                  <div className="achieve-card" title="10 Day Streak">
                    <div className="achieve-icon">🔥</div>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '12.5px' }}>Streak Master</div>
                      <div style={{ fontSize: '10.5px', color: 'var(--text-dimmer)' }}>10 Days</div>
                    </div>
                  </div>

                  <div className="achieve-card" title="100 Solved">
                    <div className="achieve-icon">💯</div>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '12.5px' }}>Century</div>
                      <div style={{ fontSize: '10.5px', color: 'var(--text-dimmer)' }}>100 Solved</div>
                    </div>
                  </div>

                  <div className="achieve-card locked" title="Locked: Solve 50 DP Problems">
                    <div className="achieve-icon">🧠</div>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '12.5px' }}>DP Wizard</div>
                      <div style={{ fontSize: '10.5px', color: 'var(--text-dimmer)' }}>Locked</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
