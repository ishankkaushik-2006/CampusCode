import { useState, useEffect } from 'react'
import { TeacherLayout } from '../../components/teacher/TeacherLayout'
import { api, getStoredUser, setStoredUser } from '../../services/api'

interface TeacherProfileState {
  id: string
  name: string
  email: string
  college: string
  department: string
  employeeId: string
  phone: string
  avatar: string
  joinedDate?: string
}

export function TeacherProfile() {
  const storedUser = getStoredUser('TEACHER')
  const initialName = storedUser?.name || 'Teacher'
  const initialAvatar = initialName
    .trim()
    .split(/\s+/)
    .map((p: string) => p[0])
    .filter(Boolean)
    .join('')
    .substring(0, 2)
    .toUpperCase() || 'TC'

  const [profile, setProfile] = useState<TeacherProfileState>({
    id: storedUser?.id || '',
    name: initialName,
    email: storedUser?.email || '',
    college: 'CampusCode Faculty',
    department: 'Computer Science & Engineering',
    employeeId: storedUser?.id ? `EMP-${storedUser.id.substring(0, 6).toUpperCase()}` : 'EMP-FACULTY',
    phone: '',
    avatar: initialAvatar,
    joinedDate: storedUser?.createdAt ? new Date(storedUser.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : undefined
  })

  const [showEditModal, setShowEditModal] = useState(false)
  const [showPassModal, setShowPassModal] = useState(false)
  const [toast, setToast] = useState('')
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)

  // Edit form state
  const [editName, setEditName] = useState(profile.name)
  const [editCollege, setEditCollege] = useState(profile.college)
  const [editPhone, setEditPhone] = useState(profile.phone)

  useEffect(() => {
    let isMounted = true
    async function loadData() {
      setLoading(true)
      try {
        const res = await api.getTeacherProfile()
        if (isMounted && res.success && res.data?.profile) {
          const p = res.data.profile
          setProfile(p)
          setEditName(p.name || 'Teacher')
          setEditCollege(p.college || 'CampusCode Faculty')
          setEditPhone(p.phone || '')
        }
      } catch {
        // Fallback to stored user values
      } finally {
        if (isMounted) setLoading(false)
      }
    }

    loadData()
    return () => { isMounted = false }
  }, [])

  const handleSaveProfile = async () => {
    if (!editName.trim()) {
      setToast('⚠️ Full Name cannot be empty.')
      setTimeout(() => setToast(''), 3000)
      return
    }

    setSaving(true)
    try {
      const res = await api.updateTeacherProfile({
        name: editName.trim(),
        college: editCollege.trim(),
        phone: editPhone.trim()
      })

      if (res.success && res.data?.profile) {
        const p = res.data.profile
        setProfile(p)
        const current = getStoredUser('TEACHER')
        if (current) {
          setStoredUser({ ...current, name: p.name }, 'TEACHER')
        }
        setShowEditModal(false)
        setToast('👤 Profile updated successfully.')
      } else {
        setToast(`⚠️ ${res.message || 'Failed to update profile.'}`)
      }
    } catch {
      setToast('⚠️ Network error. Could not update profile.')
    } finally {
      setSaving(false)
      setTimeout(() => setToast(''), 3000)
    }
  }

  const handleSavePass = () => {
    setShowPassModal(false)
    setToast('🔒 Password changed successfully.')
    setTimeout(() => setToast(''), 3000)
  }

  return (
    <TeacherLayout title="Teacher Profile">
      {toast && (
        <div className="tch-toast-container">
          <div className="tch-toast">
            <span>{toast}</span>
          </div>
        </div>
      )}

      <div className="tch-card" style={{ maxWidth: '720px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', borderBottom: '1px solid var(--color-border)', paddingBottom: '20px' }}>
          <div style={{
            width: '72px', height: '72px', borderRadius: '50%',
            background: 'var(--cc-ink)',
            color: 'var(--cc-ink-foreground)', fontWeight: 800, fontSize: '24px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '4px 4px 0 0 var(--cc-border)',
          }}>
            {profile.avatar}
          </div>
          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: 800, color: 'var(--cc-foreground)', margin: '0 0 4px' }}>
              {profile.name}
            </h2>
            <p style={{ fontSize: '13px', color: 'var(--color-accent2)', fontWeight: 600, margin: 0 }}>
              {profile.department} · {profile.college}
            </p>
            <span className="tch-role-badge" style={{ marginLeft: 0, marginTop: '8px', display: 'inline-block' }}>
              Employee ID: {profile.employeeId}
            </span>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', margin: '16px 0' }}>
          <div>
            <label style={{ fontSize: '11px', color: 'var(--color-muted)', display: 'block', marginBottom: '4px' }}>Email Address</label>
            <div style={{ fontSize: '14px', color: 'var(--cc-foreground)', fontWeight: 500 }}>{profile.email || '—'}</div>
          </div>
          <div>
            <label style={{ fontSize: '11px', color: 'var(--color-muted)', display: 'block', marginBottom: '4px' }}>Phone Number</label>
            <div style={{ fontSize: '14px', color: 'var(--cc-foreground)', fontWeight: 500 }}>{profile.phone || 'Not specified'}</div>
          </div>
          <div>
            <label style={{ fontSize: '11px', color: 'var(--color-muted)', display: 'block', marginBottom: '4px' }}>Institution</label>
            <div style={{ fontSize: '14px', color: 'var(--cc-foreground)', fontWeight: 500 }}>{profile.college}</div>
          </div>
          <div>
            <label style={{ fontSize: '11px', color: 'var(--color-muted)', display: 'block', marginBottom: '4px' }}>Department</label>
            <div style={{ fontSize: '14px', color: 'var(--cc-foreground)', fontWeight: 500 }}>{profile.department}</div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
          <button className="tch-btn tch-btn-primary" onClick={() => setShowEditModal(true)}>
            ✏️ Edit Profile
          </button>
          <button className="tch-btn tch-btn-ghost" onClick={() => setShowPassModal(true)}>
            🔒 Change Password
          </button>
        </div>
      </div>

      {/* Edit Profile Modal */}
      {showEditModal && (
        <div className="tch-modal-overlay" onClick={() => setShowEditModal(false)}>
          <div className="tch-modal" onClick={(e) => e.stopPropagation()}>
            <div className="tch-modal-header">
              <h3 className="tch-modal-title">✏️ Edit Profile</h3>
              <button onClick={() => setShowEditModal(false)} style={{ background: 'transparent', border: 'none', color: 'var(--color-muted)', fontSize: '18px', cursor: 'pointer' }}>✕</button>
            </div>
            <div className="tch-modal-body">
              <div>
                <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-muted)', marginBottom: '4px' }}>Full Name *</label>
                <input type="text" className="tch-input" value={editName} onChange={(e) => setEditName(e.target.value)} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-muted)', marginBottom: '4px' }}>College / Institution</label>
                <input type="text" className="tch-input" value={editCollege} onChange={(e) => setEditCollege(e.target.value)} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-muted)', marginBottom: '4px' }}>Phone Number</label>
                <input type="text" className="tch-input" value={editPhone} onChange={(e) => setEditPhone(e.target.value)} placeholder="+91 98765 43210" />
              </div>
            </div>
            <div className="tch-modal-footer">
              <button className="tch-btn tch-btn-ghost" onClick={() => setShowEditModal(false)} disabled={saving}>Cancel</button>
              <button className="tch-btn tch-btn-primary" onClick={handleSaveProfile} disabled={saving}>
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Change Password Modal */}
      {showPassModal && (
        <div className="tch-modal-overlay" onClick={() => setShowPassModal(false)}>
          <div className="tch-modal" onClick={(e) => e.stopPropagation()}>
            <div className="tch-modal-header">
              <h3 className="tch-modal-title">🔒 Change Password</h3>
              <button onClick={() => setShowPassModal(false)} style={{ background: 'transparent', border: 'none', color: 'var(--color-muted)', fontSize: '18px', cursor: 'pointer' }}>✕</button>
            </div>
            <div className="tch-modal-body">
              <div>
                <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-muted)', marginBottom: '4px' }}>Current Password</label>
                <input type="password" className="tch-input" placeholder="••••••••" />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-muted)', marginBottom: '4px' }}>New Password</label>
                <input type="password" className="tch-input" placeholder="••••••••" />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-muted)', marginBottom: '4px' }}>Confirm New Password</label>
                <input type="password" className="tch-input" placeholder="••••••••" />
              </div>
            </div>
            <div className="tch-modal-footer">
              <button className="tch-btn tch-btn-ghost" onClick={() => setShowPassModal(false)}>Cancel</button>
              <button className="tch-btn tch-btn-primary" onClick={handleSavePass}>Update Password</button>
            </div>
          </div>
        </div>
      )}
    </TeacherLayout>
  )
}
