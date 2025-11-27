export interface User {
  username: string;
  token: string;
}

export enum JobStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
}

export interface MigrationJob {
  id: string;
  status: JobStatus;
  progress: number; // 0 to 100
  logs: string[];
  startedAt: string;
  completedAt?: string;
  source?: string;
  destination?: string;
}

export interface LoginResponse {
  token: string;
  user: {
    username: string;
    role: string;
  };
}

export interface StartMigrationResponse {
  job_id: string;
  message: string;
}

export interface AuthContextType {
  user: User | null;
  login: (token: string, username: string) => void;
  logout: () => void;
  isAuthenticated: boolean;
}
