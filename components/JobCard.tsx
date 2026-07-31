'use client';

import { type Job } from '@/services/api';
import StatusBadge from './StatusBadge';

interface JobCardProps {
  job: Job;
  onClick?: () => void;
}

export default function JobCard({ job, onClick }: JobCardProps) {
  const createdDate = new Date(job.createdAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <button
      onClick={onClick}
      className="group relative w-full rounded-lg border border-gray-200 bg-white p-4 text-left shadow-sm transition-all hover:shadow-md hover:border-gray-300"
    >
      <div className="flex items-start justify-between gap-2 mb-3">
        <h3 className="font-semibold text-gray-900 line-clamp-2 flex-1">{job.title || 'Untitled Job'}</h3>
      </div>

      <div className="flex items-center justify-between gap-4">
        <StatusBadge status={job.status} />
        <span className="text-xs text-gray-500">{createdDate}</span>
      </div>

      {job.pdfUrl && (
        <div className="mt-3 pt-3 border-t border-gray-100">
          <a
            href={job.pdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="text-sm text-blue-600 hover:text-blue-800 underline"
          >
            📄 Download PDF
          </a>
        </div>
      )}
    </button>
  );
}
