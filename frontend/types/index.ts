export interface Admin {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar?: string;
}

export interface AppStats {
  users: number;
  clients: number;
  volume: number;
  transactions: number;
  trend: number[];
  status: "online" | "offline";
}

export interface DashboardStats {
  crm: AppStats;
  lms: AppStats;
  media: AppStats;
  finance: AppStats;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  status: "active" | "inactive";
  createdAt: string;
  app?: string;
}

export interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  status: string;
  balance?: number;
  createdAt: string;
}

export interface Transaction {
  id: string;
  clientName: string;
  amount: number;
  type: string;
  status: string;
  createdAt: string;
}

export interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string;
  status: string;
  source: string;
  createdAt: string;
}

export interface Call {
  id: string;
  clientName: string;
  duration: number;
  type: string;
  status: string;
  createdAt: string;
}

export interface Course {
  id: string;
  title: string;
  instructor: string;
  enrollments: number;
  status: string;
  createdAt: string;
}

export interface Enrollment {
  id: string;
  studentName: string;
  courseName: string;
  progress: number;
  status: string;
  createdAt: string;
}

export interface Connector {
  id: string;
  name: string;
  type: string;
  status: string;
  tasks: number;
  createdAt: string;
}

export interface Task {
  id: string;
  title: string;
  connectorName: string;
  status: string;
  priority: string;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  adminName: string;
  action: string;
  resource: string;
  app: string;
  ip: string;
  createdAt: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface StatCardData {
  label: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  color: string;
  change?: number;
}
