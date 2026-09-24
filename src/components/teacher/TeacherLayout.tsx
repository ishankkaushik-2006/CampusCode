import { useState, ReactNode } from 'react'
import { TeacherSidebar } from './TeacherSidebar'
import { TeacherHeader } from './TeacherHeader'

interface TeacherLayoutProps {
  title: string
  children: ReactNode
}

export function TeacherLayout({ title, children }: TeacherLayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="tch-app">
      <TeacherSidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
      <main className="tch-main">
        <TeacherHeader
          title={title}
          onToggleMobileMenu={() => setMobileOpen(!mobileOpen)}
        />
        <div className="tch-content">
          {children}
        </div>
      </main>
    </div>
  )
}
