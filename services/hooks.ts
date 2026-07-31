'use client';

import { useEffect, useState, useCallback } from 'react';
import { apiClient, type Job, type JobDetail } from './api';
import { JOB_STATUS, API_POLLING_INTERVAL } from '@/lib/constants';

export interface UsePollingState {
  job: Job | null;
  loading: boolean;
  error: string | null;
}

export interface UseJobState {
  detail: JobDetail | null;
  loading: boolean;
  error: string | null;
}

export interface UsePreviousJobsState {
  jobs: Job[];
  loading: boolean;
  error: string | null;
}

/**
 * Hook to poll job status until it reaches DONE or FAILED
 */
export function usePolling(jobId: string | null, enabled: boolean = true): UsePollingState {
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!jobId || !enabled) return;

    let intervalId: NodeJS.Timeout;
    let isMounted = true;

    const poll = async () => {
      setLoading(true);
      const response = await apiClient.getJob(jobId);

      if (!isMounted) return;

      if (response.success && response.data) {
        setJob(response.data);
        setError(null);

        // Stop polling if job is DONE or FAILED
        if (response.data.status === JOB_STATUS.DONE || response.data.status === JOB_STATUS.FAILED) {
          setLoading(false);
          if (intervalId) clearInterval(intervalId);
          return;
        }
      } else {
        setError(response.errorMessage || 'Failed to fetch job status');
        // Stop polling on error (e.g. 404 Not Found)
        if (intervalId) clearInterval(intervalId);
      }

      setLoading(false);
    };

    // Initial poll immediately
    poll();

    // Then poll at intervals
    intervalId = setInterval(poll, API_POLLING_INTERVAL);

    return () => {
      isMounted = false;
      if (intervalId) clearInterval(intervalId);
    };
  }, [jobId, enabled]);

  return { job, loading, error };
}

/**
 * Hook to fetch job detail
 */
export function useJob(jobId: string | null): UseJobState {
  const [detail, setDetail] = useState<JobDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchJob = useCallback(async () => {
    if (!jobId) return;

    setLoading(true);
    const response = await apiClient.getJobDetail(jobId);

    if (response.success && response.data) {
      setDetail(response.data);
      setError(null);
    } else {
      setError(response.errorMessage || 'Failed to fetch job details');
    }

    setLoading(false);
  }, [jobId]);

  useEffect(() => {
    fetchJob();
  }, [fetchJob]);

  return { detail, loading, error };
}

/**
 * Hook to fetch all previous jobs
 */
export function usePreviousJobs(): UsePreviousJobsState {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    const response = await apiClient.getAllJobs();

    if (response.success && response.data) {
      setJobs(response.data);
      setError(null);
    } else {
      setError(response.errorMessage || 'Failed to fetch jobs');
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  return { jobs, loading, error };
}
