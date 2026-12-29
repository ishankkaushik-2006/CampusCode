// Centralized API client for CampusCode frontend

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

export type AuthPortal = 'STUDENT' | 'TEACHER'

const PORTAL_STORAGE_KEYS: Record<AuthPortal, { token: string; user: string }> = {
  STUDENT: {
    token: 'campuscode_student_token',
    user: 'campuscode_student_user',
  },
  TEACHER: {
    token: 'campuscode_teacher_token',
    user: 'campuscode_teacher_user',
  },
}

export function getActivePortal(pathname?: string): AuthPortal {
  const path = pathname ?? (typeof window !== 'undefined' ? window.location.pathname : '/')
  return path.startsWith('/teacher') ? 'TEACHER' : 'STUDENT'
}

export function getPortalStorageKeys(portal?: AuthPortal): { token: string; user: string } {
  return PORTAL_STORAGE_KEYS[portal ?? getActivePortal()]
}

function dispatchAuthChange(portal: AuthPortal): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('campuscode-auth-change', { detail: { portal } }))
  }
}

export function getAuthToken(portal?: AuthPortal): string {
  const { token } = getPortalStorageKeys(portal)
  return localStorage.getItem(token) || ''
}

export function setAuthToken(token: string, portal?: AuthPortal): void {
  const resolvedPortal = portal ?? getActivePortal()
  localStorage.setItem(PORTAL_STORAGE_KEYS[resolvedPortal].token, token)
  dispatchAuthChange(resolvedPortal)
}

export function getStoredUser(portal?: AuthPortal): any | null {
  const { user } = getPortalStorageKeys(portal)
  const raw = localStorage.getItem(user)
  if (!raw) return null
  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
}

export function setStoredUser(user: any, portal?: AuthPortal): void {
  const resolvedPortal = portal ?? getActivePortal()
  localStorage.setItem(PORTAL_STORAGE_KEYS[resolvedPortal].user, JSON.stringify(user))
  dispatchAuthChange(resolvedPortal)
}

export function clearAuth(portal?: AuthPortal): void {
  const resolvedPortal = portal ?? getActivePortal()
  localStorage.removeItem(PORTAL_STORAGE_KEYS[resolvedPortal].token)
  localStorage.removeItem(PORTAL_STORAGE_KEYS[resolvedPortal].user)
  dispatchAuthChange(resolvedPortal)
}

export function getUserInitials(name?: string | null, username?: string | null): string {
  if (name && name.trim()) {
    const parts = name.trim().split(/\s+/).filter(Boolean)
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase()
    }
    return parts[0].slice(0, 2).toUpperCase()
  }
  if (username && username.trim()) {
    return username.trim().slice(0, 2).toUpperCase()
  }
  return 'ST'
}

export function getUserDisplayName(user?: any | null): string {
  if (!user) return 'Student'
  return user.name || user.username || 'Student'
}

export interface ApiResponse<T = any> {
  success: boolean
  message?: string
  data?: T
  error?: string
}

export async function apiFetch<T = any>(
  endpoint: string,
  options: RequestInit & { portal?: AuthPortal; skipAuth?: boolean } = {}
): Promise<ApiResponse<T>> {
  const { portal, skipAuth, ...fetchOptions } = options
  const token = skipAuth ? '' : getAuthToken(portal)
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(fetchOptions.headers as Record<string, string> || {}),
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${endpoint}`

  try {
    const response = await fetch(url, {
      ...fetchOptions,
      headers,
    })

    const data = await response.json().catch(() => ({}))

    if (!response.ok) {
      return {
        success: false,
        message: data.message || `Request failed with status ${response.status}`,
        error: data.error || `HTTP_${response.status}`,
        data: data.data,
      }
    }

    return {
      success: true,
      message: data.message,
      data: data.data !== undefined ? data.data : data,
    }
  } catch (err: any) {
    return {
      success: false,
      message: err.message || 'Network error. Failed to connect to server.',
      error: 'NETWORK_ERROR',
    }
  }
}

export const api = {
  // Auth endpoints
  login: async (identifier: string, password: string, portal?: AuthPortal) => {
    const targetPortal: AuthPortal = portal ?? getActivePortal()
    const res = await apiFetch('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier, password, portal: targetPortal }),
      skipAuth: true,
    })
    if (res.success && res.data) {
      const token = res.data.token || res.data.data?.token
      const user = res.data.user || res.data.data?.user
      if (token) setAuthToken(token, targetPortal)
      if (user) setStoredUser(user, targetPortal)
    }
    return res
  },

  register: async (
    name: string,
    email: string,
    username: string,
    password: string,
    role = 'STUDENT',
    extra?: {
      college?: string
      department?: string
      teacherId?: string
      employeeId?: string
      phone?: string
      [key: string]: any
    }
  ) => {
    const targetPortal: AuthPortal = role.toUpperCase() === 'TEACHER' ? 'TEACHER' : 'STUDENT'
    const res = await apiFetch('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, username, password, role, ...extra }),
      skipAuth: true,
    })
    if (res.success && res.data) {
      const token = res.data.token || res.data.data?.token
      const user = res.data.user || res.data.data?.user
      if (token) setAuthToken(token, targetPortal)
      if (user) setStoredUser(user, targetPortal)
    }
    return res
  },

  getMe: async (portal?: AuthPortal) => {
    const targetPortal: AuthPortal = portal ?? getActivePortal()
    const res = await apiFetch('/api/auth/me', { portal: targetPortal })
    if (res.success && res.data?.user) {
      setStoredUser(res.data.user, targetPortal)
    }
    return res
  },

  // Problems endpoints
  getProblems: async (params?: {
    page?: number
    limit?: number
    difficulty?: string
    search?: string
    topic?: string
    status?: string
    sortBy?: string
    order?: string
  }) => {
    const query = new URLSearchParams()
    if (params?.page) query.append('page', String(params.page))
    if (params?.limit) query.append('limit', String(params.limit))
    if (params?.difficulty && params.difficulty !== 'All') query.append('difficulty', params.difficulty.toUpperCase())
    if (params?.search) query.append('search', params.search)
    if (params?.topic && params.topic !== 'All') query.append('topic', params.topic)
    if (params?.status && params.status !== 'All') query.append('status', params.status.toUpperCase())
    if (params?.sortBy) query.append('sortBy', params.sortBy)
    if (params?.order) query.append('order', params.order)
    const queryString = query.toString() ? `?${query.toString()}` : ''
    return apiFetch(`/api/problems${queryString}`)
  },

  getProblem: async (id: string) => {
    return apiFetch(`/api/problems/${id}`)
  },

  getProblemHints: async (id: string) => {
    return apiFetch(`/api/problems/${id}/hints`)
  },

  getProblemEditorial: async (id: string) => {
    return apiFetch(`/api/problems/${id}/editorial`)
  },

  createProblem: async (problemData: any) => {
    return apiFetch('/api/problems', {
      method: 'POST',
      body: JSON.stringify(problemData),
    })
  },

  updateProblem: async (id: string, problemData: any) => {
    return apiFetch(`/api/problems/${id}`, {
      method: 'PUT',
      body: JSON.stringify(problemData),
    })
  },

  deleteProblem: async (id: string) => {
    return apiFetch(`/api/problems/${id}`, {
      method: 'DELETE',
    })
  },

  // Test Cases endpoints
  getTestCases: async (problemId: string) => {
    return apiFetch(`/api/problems/${problemId}/test-cases`)
  },

  createTestCase: async (problemId: string, testCaseData: any) => {
    return apiFetch(`/api/problems/${problemId}/test-cases`, {
      method: 'POST',
      body: JSON.stringify(testCaseData),
    })
  },

  updateTestCase: async (id: string, testCaseData: any) => {
    return apiFetch(`/api/test-cases/${id}`, {
      method: 'PUT',
      body: JSON.stringify(testCaseData),
    })
  },

  deleteTestCase: async (id: string) => {
    return apiFetch(`/api/test-cases/${id}`, {
      method: 'DELETE',
    })
  },

  // Submissions endpoints
  runCode: async (problemId: string, language: string, sourceCode: string) => {
    return apiFetch('/api/submissions/run', {
      method: 'POST',
      body: JSON.stringify({ problemId, language, sourceCode }),
      portal: 'STUDENT',
    })
  },

  submitCode: async (problemId: string, language: string, sourceCode: string) => {
    return apiFetch('/api/submissions', {
      method: 'POST',
      body: JSON.stringify({ problemId, language, sourceCode }),
      portal: 'STUDENT',
    })
  },

  getSubmissions: async (params?: { page?: number; limit?: number; problemId?: string }) => {
    const query = new URLSearchParams()
    if (params?.page) query.append('page', String(params.page))
    if (params?.limit) query.append('limit', String(params.limit))
    if (params?.problemId) query.append('problemId', params.problemId)
    const queryString = query.toString() ? `?${query.toString()}` : ''
    return apiFetch(`/api/submissions${queryString}`, { portal: 'STUDENT' })
  },

  getSubmission: async (id: string) => {
    return apiFetch(`/api/submissions/${id}`, { portal: 'STUDENT' })
  },

  getProgress: async () => {
    return apiFetch('/api/submissions/progress', { portal: 'STUDENT' })
  },

  updateProfile: async (profileData: { name?: string; bio?: any }) => {
    return apiFetch('/api/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData),
      portal: 'STUDENT',
    })
  },

  // Teacher Panel endpoints
  getTeacherDashboard: async () => {
    return apiFetch('/api/teacher/dashboard', { portal: 'TEACHER' })
  },

  getTeacherStats: async () => {
    return apiFetch('/api/teacher/stats', { portal: 'TEACHER' })
  },

  getTeacherStudents: async (params?: { includeTestFixtures?: boolean }) => {
    const query = params?.includeTestFixtures ? '?includeTestFixtures=true' : ''
    return apiFetch(`/api/teacher/students${query}`, { portal: 'TEACHER' })
  },

  getTeacherSubmissions: async (params?: { page?: number; limit?: number; status?: string; search?: string }) => {
    const query = new URLSearchParams()
    if (params?.page) query.append('page', String(params.page))
    if (params?.limit) query.append('limit', String(params.limit))
    if (params?.status && params.status !== 'All') query.append('status', params.status)
    if (params?.search) query.append('search', params.search)
    const queryString = query.toString() ? `?${query.toString()}` : ''
    return apiFetch(`/api/teacher/submissions${queryString}`, { portal: 'TEACHER' })
  },

  getTeacherAnalytics: async () => {
    return apiFetch('/api/teacher/analytics', { portal: 'TEACHER' })
  },

  getTeacherProfile: async () => {
    return apiFetch('/api/teacher/profile', { portal: 'TEACHER' })
  },

  updateTeacherProfile: async (profileData: { name?: string; college?: string; department?: string; phone?: string }) => {
    return apiFetch('/api/teacher/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData),
      portal: 'TEACHER',
    })
  },
}
