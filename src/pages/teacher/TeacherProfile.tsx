import { useState } from 'react'
import { TeacherLayout } from '../../components/teacher/TeacherLayout'
import { initialTeacherProfile } from '../../data/teacherMockData'

export function TeacherProfile() {
  const [profile, setProfile] = useState(initialTeacherProfile)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showPassModal, setShowPassModal] = useState(false)
  const [toast, setToast] = useState('')

  // Edit form state
  const [editName, setEditName] = useState(profile.name)
  const [editCollege, setEditCollege] = useState(profile.college)
  const [editPhone, setEditPhone] = useState(profile.phone)

  const handleSaveProfile = () => {
    setProfile({
      ...profile,
      name: editName,
      college: editCollege,
      phone: editPhone,
    })
    setShowEditModal(false)
    setToast('👤 Profile updated successfully.')
    setTimeout(() => setToast(''), 3000)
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
            background: 'linear-gradient(135deg, var(--color-accent2), var(--color-accent))',
            color: '#080c14', fontWeight: 800, fontSize: '24px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 0 20px rgba(167,139,250,0.3)',
          }}>
            {profile.avatar}
          </div>
          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: 800, color: '#f8fafc', margin: '0 0 4px' }}>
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

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', margin: '12px 0' }}>
          <div>
            <label style={{ fontSize: '11px', color: 'var(--color-muted)', display: 'block', marginBottom: '4px' }}>Email Address</label>
            <div style={{ fontSize: '14px', color: '#f8fafc', fontWeight: 500 }}>{profile.email}</div>
          </div>
          <div>
            <label style={{ fontSize: '11px', color: 'var(--color-muted)', display: 'block', marginBottom: '4px' }}>Phone Number</label>
            <div style={{ fontSize: '14px', color: '#f8fafc', fontWeight: 500 }}>{profile.phone}</div>
          </div>
          <div>
            <label style={{ fontSize: '11px', color: 'var(--color-muted)', display: 'block', marginBottom: '4px' }}>Institution</label>
            <div style={{ fontSize: '14px', color: '#f8fafc', fontWeight: 500 }}>{profile.college}</div>
          </div>
          <div>
            <label style={{ fontSize: '11px', color: 'var(--color-muted)', display: 'block', marginBottom: '4px' }}>Department</label>
            <div style={{ fontSize: '14px', color: '#f8fafc', fontWeight: 500 }}>{profile.department}</div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '12px', marginTop: '12px' }}>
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
                <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-muted)', marginBottom: '4px' }}>Full Name</label>
                <input type="text" className="tch-input" value={editName} onChange={(e) => setEditName(e.target.value)} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-muted)', marginBottom: '4px' }}>College / Institution</label>
                <input type="text" className="tch-input" value={editCollege} onChange={(e) => setEditCollege(e.target.value)} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-muted)', marginBottom: '4px' }}>Phone Number</label>
                <input type="text" className="tch-input" value={editPhone} onChange={(e) => setEditPhone(e.target.value)} />
              </div>
            </div>
            <div className="tch-modal-footer">
              <button className="tch-btn tch-btn-ghost" onClick={() => setShowEditModal(false)}>Cancel</button>
              <button className="tch-btn tch-btn-primary" onClick={handleSaveProfile}>Save Changes</button>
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
