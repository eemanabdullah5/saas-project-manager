import type {
  AISummaryRequest,
  AISummaryResponse,
  DashboardSummary,
  GoogleAuthRequest,
  NotificationListResponse,
  OrganizationResponse,
  OrganizationUpdate,
  PasswordUpdate,
  ProjectCreate,
  ProjectListResponse,
  ProjectResponse,
  ProjectUpdate,
  TaskCreate,
  TaskListResponse,
  TaskResponse,
  TaskUpdate,
  TeamListResponse,
  TeamResponse,
  TokenResponse,
  UserProfile,
  UserRegisterRequest,
  UserUpdate,
} from '@/types/api'

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000'
const TOKEN_KEY = 'pm_token'
const USER_KEY = 'pm_user'

// ── Storage helpers ───────────────────────────────────────────────────────────

export const tokenStorage = {
  get: (): string | null =>
    typeof window !== 'undefined' ? localStorage.getItem(TOKEN_KEY) : null,
  set: (t: string) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
}

export const userStorage = {
  get: (): UserProfile | null => {
    if (typeof window === 'undefined') return null
    try {
      const raw = localStorage.getItem(USER_KEY)
      return raw ? (JSON.parse(raw) as UserProfile) : null
    } catch {
      return null
    }
  },
  set: (u: UserProfile) => localStorage.setItem(USER_KEY, JSON.stringify(u)),
  clear: () => localStorage.removeItem(USER_KEY),
}

// ── Typed error class ─────────────────────────────────────────────────────────

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly body?: unknown,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

// ── Core fetch wrapper ────────────────────────────────────────────────────────

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = tokenStorage.get()
  const headers = new Headers(init.headers)

  if (token) headers.set('Authorization', `Bearer ${token}`)
  // Skip Content-Type for FormData — browser sets boundary automatically
  if (!(init.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json')
  }

  const res = await fetch(`${API_BASE}${path}`, { ...init, headers })

  if (res.status === 401) {
    tokenStorage.clear()
    userStorage.clear()
    if (typeof window !== 'undefined') window.location.replace('/login')
    throw new ApiError('Unauthorized', 401)
  }

  if (res.status === 204) return undefined as T

  const data: unknown = await res.json()

  if (!res.ok) {
    const rawDetail = (data as { detail?: unknown }).detail
    let detail = 'Request failed'
    if (typeof rawDetail === 'string') {
      detail = rawDetail
    } else if (Array.isArray(rawDetail)) {
      // FastAPI validation errors: [{ loc, msg, type }, ...]
      detail = rawDetail
        .map((e) => (e && typeof e === 'object' && 'msg' in e ? String(e.msg) : String(e)))
        .join('; ')
    }
    throw new ApiError(detail, res.status, data)
  }

  return data as T
}

// ── Auth endpoints ────────────────────────────────────────────────────────────

export const auth = {
  login: (email: string, password: string) =>
    request<TokenResponse>('/api/v1/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  register: (data: UserRegisterRequest) =>
    request<TokenResponse>('/api/v1/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  google: (data: GoogleAuthRequest) =>
    request<TokenResponse>('/api/v1/auth/google', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  me: () => request<UserProfile>('/api/v1/auth/me'),

  updateProfile: (data: UserUpdate) =>
    request<UserProfile>('/api/v1/auth/me', {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  changePassword: (data: PasswordUpdate) =>
    request<void>('/api/v1/auth/me/password', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
}

// ── AI endpoints ──────────────────────────────────────────────────────────────

export const ai = {
  summary: (data: AISummaryRequest) =>
    request<AISummaryResponse>('/api/v1/ai/summary', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
}

// ── Dashboard endpoints ───────────────────────────────────────────────────────

export const dashboard = {
  summary: () => request<DashboardSummary>('/api/v1/dashboard/summary'),
}

// ── Organization endpoints ────────────────────────────────────────────────────

export const organizations = {
  get: () => request<OrganizationResponse>('/api/v1/organizations/me'),

  update: (data: OrganizationUpdate) =>
    request<OrganizationResponse>('/api/v1/organizations/me', {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
}

// ── Team endpoints ────────────────────────────────────────────────────────────

export const teams = {
  list: () => request<TeamListResponse>('/api/v1/teams'),

  get: (id: string) => request<TeamResponse>(`/api/v1/teams/${id}`),
}

// ── Notification endpoints ────────────────────────────────────────────────────

export const notifications = {
  list: () => request<NotificationListResponse>('/api/v1/notifications'),
}

// ── Project endpoints ─────────────────────────────────────────────────────────

export const projects = {
  list: (params?: { skip?: number; limit?: number; status?: string }) => {
    const qs = new URLSearchParams()
    if (params?.skip != null) qs.set('skip', String(params.skip))
    if (params?.limit != null) qs.set('limit', String(params.limit))
    if (params?.status) qs.set('status', params.status)
    const query = qs.toString()
    return request<ProjectListResponse>(`/api/v1/projects${query ? `?${query}` : ''}`)
  },

  get: (id: string) => request<ProjectResponse>(`/api/v1/projects/${id}`),

  create: (data: ProjectCreate) =>
    request<ProjectResponse>('/api/v1/projects', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  update: (id: string, data: ProjectUpdate) =>
    request<ProjectResponse>(`/api/v1/projects/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  delete: (id: string) =>
    request<void>(`/api/v1/projects/${id}`, { method: 'DELETE' }),

  uploadAttachment: (projectId: string, file: File) => {
    const form = new FormData()
    form.append('file', file)
    return request<{ key: string; url: string }>(
      `/api/v1/projects/${projectId}/attachments`,
      { method: 'POST', body: form },
    )
  },
}

// ── Task endpoints ────────────────────────────────────────────────────────────

export const tasks = {
  list: (params?: {
    project_id?: string
    assignee_id?: string
    status?: string
    priority?: string
    skip?: number
    limit?: number
  }) => {
    const qs = new URLSearchParams()
    if (params?.project_id) qs.set('project_id', params.project_id)
    if (params?.assignee_id) qs.set('assignee_id', params.assignee_id)
    if (params?.status) qs.set('status', params.status)
    if (params?.priority) qs.set('priority', params.priority)
    if (params?.skip != null) qs.set('skip', String(params.skip))
    if (params?.limit != null) qs.set('limit', String(params.limit))
    const query = qs.toString()
    return request<TaskListResponse>(`/api/v1/tasks${query ? `?${query}` : ''}`)
  },

  me: (params?: { status?: string; priority?: string; skip?: number; limit?: number }) => {
    const qs = new URLSearchParams()
    if (params?.status) qs.set('status', params.status)
    if (params?.priority) qs.set('priority', params.priority)
    if (params?.skip != null) qs.set('skip', String(params.skip))
    if (params?.limit != null) qs.set('limit', String(params.limit))
    const query = qs.toString()
    return request<TaskListResponse>(`/api/v1/tasks/me${query ? `?${query}` : ''}`)
  },

  get: (id: string) => request<TaskResponse>(`/api/v1/tasks/${id}`),

  create: (data: TaskCreate) =>
    request<TaskResponse>('/api/v1/tasks', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  update: (id: string, data: TaskUpdate) =>
    request<TaskResponse>(`/api/v1/tasks/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  delete: (id: string) =>
    request<void>(`/api/v1/tasks/${id}`, { method: 'DELETE' }),
}
