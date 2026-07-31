// Job status constants
export const JOB_STATUS = {
  UPLOADED: 'UPLOADED',
  DOWNLOADING: 'DOWNLOADING',
  EXTRACTING: 'EXTRACTING',
  SUMMARIZING: 'SUMMARIZING',
  GENERATING_PDF: 'GENERATING_PDF',
  DONE: 'DONE',
  FAILED: 'FAILED',
} as const;

export type JobStatus = (typeof JOB_STATUS)[keyof typeof JOB_STATUS];

// API configuration
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || '';
export const API_POLLING_INTERVAL = 2000; // 2 seconds
