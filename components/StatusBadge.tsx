import { type JobStatus, JOB_STATUS } from '@/lib/constants';

interface StatusBadgeProps {
  status: JobStatus;
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  const statusConfig: Record<JobStatus, { bg: string; text: string; label: string }> = {
    [JOB_STATUS.UPLOADED]: {
      bg: 'bg-blue-100',
      text: 'text-blue-800',
      label: 'Uploaded',
    },
    [JOB_STATUS.DOWNLOADING]: {
      bg: 'bg-yellow-100',
      text: 'text-yellow-800',
      label: 'Downloading',
    },
    [JOB_STATUS.EXTRACTING]: {
      bg: 'bg-purple-100',
      text: 'text-purple-800',
      label: 'Extracting',
    },
    [JOB_STATUS.SUMMARIZING]: {
      bg: 'bg-orange-100',
      text: 'text-orange-800',
      label: 'Summarizing',
    },
    [JOB_STATUS.GENERATING_PDF]: {
      bg: 'bg-indigo-100',
      text: 'text-indigo-800',
      label: 'Generating PDF',
    },
    [JOB_STATUS.DONE]: {
      bg: 'bg-green-100',
      text: 'text-green-800',
      label: 'Complete',
    },
    [JOB_STATUS.FAILED]: {
      bg: 'bg-red-100',
      text: 'text-red-800',
      label: 'Failed',
    },
  };

  const config = statusConfig[status];

  return (
    <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${config.bg} ${config.text}`}>
      {config.label}
    </span>
  );
}
