// ── Enums (mirror app/models/enums.py) ────────────────────────────────────────
export type ProjectStatus = 'active' | 'archived' | 'completed'
export type TaskStatus = 'todo' | 'in_progress' | 'in_review' | 'done'
export type TaskPriority = 'low' | 'medium' | 'high' | 'critical'
export type NotificationPreference = 'none' | 'at_deadline' | 'one_day_before' | 'daily'
export type UserRole = 'owner' | 'admin' | 'member'

// ── Auth ──────────────────────────────────────────────────────────────────────
export interface TokenResponse {
  access_token: string
  token_type: 'bearer'
}

export interface UserProfile {
  id: string
  email: string
  full_name: string
  role: UserRole
  organization_id: string
  organization_name: string
  is_active: boolean
}

export interface UserRegisterRequest {
  email: string
  password: string
  full_name: string
  organization_name: string
  organization_slug: string
}

export interface GoogleAuthRequest {
  id_token: string
}

export interface UserUpdate {
  full_name?: string
}

export interface PasswordUpdate {
  current_password: string
  new_password: string
}

// ── Organizations ─────────────────────────────────────────────────────────────
export interface OrganizationResponse {
  id: string
  name: string
  slug: string
  is_active: boolean
}

export interface OrganizationUpdate {
  name?: string
}

// ── Teams ─────────────────────────────────────────────────────────────────────
export interface TeamMemberResponse {
  id: string
  full_name: string
  email: string
  role: UserRole
}

export interface TeamResponse {
  id: string
  organization_id: string
  name: string
  description: string | null
  members: TeamMemberResponse[]
}

export interface TeamListResponse {
  items: TeamResponse[]
  total: number
}

// ── Notifications ─────────────────────────────────────────────────────────────
export interface NotificationResponse {
  id: string
  title: string
  body: string
  is_read: boolean
  created_at: string
}

export interface NotificationListResponse {
  items: NotificationResponse[]
  total: number
}

// ── Projects ──────────────────────────────────────────────────────────────────
export interface ProjectResponse {
  id: string
  organization_id: string
  team_id: string | null
  owner_id: string | null
  name: string
  description: string | null
  status: ProjectStatus
  created_at: string
  updated_at: string
  total_tasks: number
  completed_tasks: number
}

export interface ProjectListResponse {
  items: ProjectResponse[]
  total: number
  skip: number
  limit: number
}

export interface ProjectCreate {
  name: string
  description?: string
  team_id?: string
  status?: ProjectStatus
}

export interface ProjectUpdate {
  name?: string
  description?: string
  team_id?: string
  owner_id?: string
  status?: ProjectStatus
}

// ── Tasks ─────────────────────────────────────────────────────────────────────
export interface TaskResponse {
  id: string
  project_id: string
  organization_id: string
  assignee_id: string | null
  reporter_id: string | null
  title: string
  description: string | null
  status: TaskStatus
  priority: TaskPriority
  due_date: string | null
  notification_preference: NotificationPreference
  created_at: string
  updated_at: string
}

export interface TaskListResponse {
  items: TaskResponse[]
  total: number
  skip: number
  limit: number
}

export interface TaskCreate {
  project_id: string
  title: string
  description?: string
  assignee_id?: string
  status?: TaskStatus
  priority?: TaskPriority
  due_date?: string
  notification_preference?: NotificationPreference
}

export interface TaskUpdate {
  title?: string
  description?: string | null
  assignee_id?: string
  status?: TaskStatus
  priority?: TaskPriority
  due_date?: string | null
  notification_preference?: NotificationPreference
}

// ── AI ────────────────────────────────────────────────────────────────────────
export interface AITaskInput {
  title: string
  status: TaskStatus
  priority: TaskPriority
  due_date?: string | null
}

export interface AISummaryRequest {
  project_name: string
  project_description?: string | null
  column_counts: Record<string, number>
  tasks: AITaskInput[]
}

export interface AISummaryResponse {
  summary: string
  model: string
}

// ── Dashboard ─────────────────────────────────────────────────────────────────
export interface DashboardSummary {
  active_projects: number
  total_tasks_assigned: number
  completed_tasks: number
}

// ── API error shape returned by FastAPI ──────────────────────────────────────
export interface ApiErrorBody {
  detail: string | { msg: string; loc: string[] }[]
}
