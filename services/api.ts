import { JobStatus, MigrationJob, LoginResponse, StartMigrationResponse } from '../types';

// TOGGLE THIS TO FALSE TO USE REAL SERVER
const USE_MOCK_DATA = true;

const MOCK_DELAY = 800;

class ApiService {
  private token: string | null = null;

  setToken(token: string) {
    this.token = token;
    if (USE_MOCK_DATA) {
      localStorage.setItem('mock_token', token);
    }
  }

  getToken() {
    return this.token || localStorage.getItem('mock_token');
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const headers = {
      'Content-Type': 'application/json',
      ...(this.token ? { 'Authorization': `Bearer ${this.token}` } : {}),
      ...options.headers,
    };

    const response = await fetch(endpoint, { ...options, headers });
    if (!response.ok) {
      throw new Error(`API Error: ${response.statusText}`);
    }
    return response.json();
  }

  // --- Auth ---

  async login(username: string, password: string): Promise<LoginResponse> {
    if (USE_MOCK_DATA) {
      await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
      if (username === 'admin@example.com' && password === 'password') {
        return {
          token: 'mock-jwt-token-xyz-123',
          user: { username, role: 'admin' }
        };
      }
      throw new Error('Invalid credentials');
    }
    return this.request<LoginResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
  }

  // --- Migration ---

  async startMigration(): Promise<StartMigrationResponse> {
    if (USE_MOCK_DATA) {
      await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
      const newJobId = `job_${Date.now()}`;
      // Initialize mock job state in local storage for persistence across reloads
      const existingJobs = this.getMockJobs();
      const newJob: MigrationJob = {
        id: newJobId,
        status: JobStatus.PENDING,
        progress: 0,
        logs: ['Job initialized...'],
        startedAt: new Date().toISOString(),
        source: 'Legacy DB (PostgreSQL)',
        destination: 'Cloud Warehouse (BigQuery)'
      };
      localStorage.setItem('mock_jobs', JSON.stringify([newJob, ...existingJobs]));
      return { job_id: newJobId, message: 'Migration started successfully' };
    }
    return this.request<StartMigrationResponse>('/api/migrate/start', {
      method: 'POST',
    });
  }

  async getJobStatus(jobId: string): Promise<MigrationJob> {
    if (USE_MOCK_DATA) {
      // Simulate progress for the mock job
      const jobs = this.getMockJobs();
      const jobIndex = jobs.findIndex(j => j.id === jobId);
      
      if (jobIndex === -1) throw new Error('Job not found');
      
      const job = jobs[jobIndex];
      
      // Simulate updates based on time elapsed
      if (job.status !== JobStatus.COMPLETED && job.status !== JobStatus.FAILED) {
        const elapsed = Date.now() - new Date(job.startedAt).getTime();
        
        if (elapsed > 1000 && job.progress < 10) {
           job.status = JobStatus.PROCESSING;
           job.progress = 10;
           job.logs.push('Connecting to source database...');
        } else if (elapsed > 3000 && job.progress < 40) {
           job.progress = 40;
           job.logs.push('Extracting data schema...');
        } else if (elapsed > 6000 && job.progress < 70) {
           job.progress = 70;
           job.logs.push('Transforming records (Batch 1/5)...');
        } else if (elapsed > 9000 && job.progress < 90) {
           job.progress = 90;
           job.logs.push('Verifying integrity constraints...');
        } else if (elapsed > 12000) {
           job.status = JobStatus.COMPLETED;
           job.progress = 100;
           job.logs.push('Migration completed successfully.');
           job.completedAt = new Date().toISOString();
        }
        
        // Random failure chance for realism (0%)
        // if (Math.random() > 0.99) { job.status = JobStatus.FAILED; ... }
        
        jobs[jobIndex] = job;
        localStorage.setItem('mock_jobs', JSON.stringify(jobs));
      }
      
      return job;
    }
    return this.request<MigrationJob>(`/api/migrate/status/${jobId}`, {
      method: 'GET',
    });
  }

  async getHistory(): Promise<MigrationJob[]> {
    if (USE_MOCK_DATA) {
      await new Promise(resolve => setTimeout(resolve, MOCK_DELAY / 2));
      return this.getMockJobs();
    }
    return this.request<MigrationJob[]>('/api/migrate/history', {
      method: 'GET',
    });
  }

  private getMockJobs(): MigrationJob[] {
    const stored = localStorage.getItem('mock_jobs');
    if (!stored) {
      // Return some fake history
      const initialHistory: MigrationJob[] = [
        {
          id: 'job_hist_1',
          status: JobStatus.COMPLETED,
          progress: 100,
          logs: ['Completed'],
          startedAt: new Date(Date.now() - 86400000).toISOString(),
          completedAt: new Date(Date.now() - 86300000).toISOString(),
          source: 'MySQL Prod',
          destination: 'S3 Archive'
        },
        {
          id: 'job_hist_2',
          status: JobStatus.FAILED,
          progress: 45,
          logs: ['Connection timeout'],
          startedAt: new Date(Date.now() - 172800000).toISOString(),
          completedAt: new Date(Date.now() - 172700000).toISOString(),
          source: 'Oracle Legacy',
          destination: 'PostgreSQL'
        }
      ];
      localStorage.setItem('mock_jobs', JSON.stringify(initialHistory));
      return initialHistory;
    }
    return JSON.parse(stored);
  }
}

export const apiService = new ApiService();
