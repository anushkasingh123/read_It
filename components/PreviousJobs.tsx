'use client';

import { usePreviousJobs } from '@/services/hooks';
import JobCard from './JobCard';
import LoadingSpinner from './LoadingSpinner';

interface PreviousJobsProps {
  onSelectJob?: (jobId: string) => void;
}

export default function PreviousJobs({ onSelectJob }: PreviousJobsProps) {
  const { jobs, loading, error } = usePreviousJobs();

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <LoadingSpinner text="Loading your jobs..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 rounded-lg bg-red-50 text-red-700">
        <p className="font-medium">Error loading jobs</p>
        <p className="text-sm">{error}</p>
      </div>
    );
  }

  if (jobs.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">No jobs yet. Create your first one above!</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {jobs.map((job) => (
        <JobCard
          key={job.id}
          job={job}
          onClick={() => onSelectJob?.(job.id)}
        />
      ))}
    </div>
  );
}
