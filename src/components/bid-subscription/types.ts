export type SubscriptionMode = 'news' | 'bid';

export type TaskStatus = 'active' | 'paused';

export type ExecutionStatus = 'success' | 'partial' | 'failed' | 'running';

export type ExecutionTrigger = 'scheduled' | 'manual' | 'published';

export type ActionStatus = 'done' | 'running' | 'skipped';

export interface TaskTemplate {
  id: string;
  label: string;
  prompt: string;
  hint: string;
}

export interface TaskSchedule {
  naturalLanguage: string;
  cadenceLabel: string;
  sendWindow: string;
  timezone: string;
}

export interface TaskExecutionAction {
  id: string;
  title: string;
  detail: string;
  tool: string;
  status: ActionStatus;
  timestamp: string;
  durationMinutes: number;
  artifact?: string;
}

export interface TaskExecution {
  id: string;
  label: string;
  status: ExecutionStatus;
  trigger: ExecutionTrigger;
  startedAt: string;
  finishedAt: string;
  durationMinutes: number;
  summary: string;
  output: string;
  actions: TaskExecutionAction[];
}

export interface SubscriptionTask {
  id: string;
  title: string;
  prompt: string;
  status: TaskStatus;
  summary: string;
  goal: string;
  tags: string[];
  deliveryChannels: string[];
  nextRunAt: string;
  createdAt: string;
  lastUpdatedAt: string;
  schedule: TaskSchedule;
  executions: TaskExecution[];
}
