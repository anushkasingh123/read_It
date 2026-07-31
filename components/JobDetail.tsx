'use client';

import { usePolling, useJob } from '@/services/hooks';
import { JOB_STATUS } from '@/lib/constants';
import StatusBadge from './StatusBadge';
import LoadingSpinner from './LoadingSpinner';
import AskQuestion from './AskQuestion';

interface JobDetailProps {
  jobId: string;
  onBack?: () => void;
}

export default function JobDetail({ jobId, onBack }: JobDetailProps) {
  // Poll for job status updates
  const { job, loading: pollingLoading } = usePolling(jobId, true);

  // Fetch detailed info when job is complete
  const { detail, loading: detailLoading } = useJob(
    job?.status === JOB_STATUS.DONE ? jobId : null,
  );

  const loading = pollingLoading || detailLoading;
  const currentJob = detail || job;

  if (!currentJob) {
    return (
      <div className="text-center py-12">
        <LoadingSpinner text="Loading job details..." />
      </div>
    );
  }

  const createdDate = new Date(currentJob.createdAt).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="w-full max-w-4xl mx-auto">
      {/* Back Button */}
      {onBack && (
        <button
          onClick={onBack}
          className="mb-6 text-blue-600 hover:text-blue-700 font-medium text-sm"
        >
          ← Back to Jobs
        </button>
      )}

      {/* Header */}
      <div className="mb-6">
        <div className="flex items-start justify-between gap-4 mb-3">
          <h1 className="text-3xl font-bold text-gray-900 flex-1">
            {currentJob.title || 'Untitled Job'}
          </h1>
          <StatusBadge status={currentJob.status} />
        </div>
        <p className="text-gray-500 text-sm">Created {createdDate}</p>
      </div>

      {/* Error State */}
      {currentJob.status === JOB_STATUS.FAILED && (
        <div className="mb-6 p-4 rounded-lg bg-red-50 border border-red-200">
          <p className="font-medium text-red-900">Processing Failed</p>
          {currentJob.errorMessage && (
            <p className="text-sm text-red-700 mt-1">{currentJob.errorMessage}</p>
          )}
        </div>
      )}

      {/* Content Sections */}
      <div className="grid grid-cols-1 gap-6">
        {/* Video Info - Hide Cloudinary URLs completely */}
        {currentJob.videoUrl && !currentJob.videoUrl.toLowerCase().includes('cloudinary') && (
          <div className="rounded-lg border border-gray-200 p-4">
            <h2 className="font-semibold text-gray-900 mb-3">Source Video</h2>
            <a
              href={currentJob.videoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm text-blue-600 hover:text-blue-800 font-medium underline"
            >
              🎬 Watch Original Video
            </a>
          </div>
        )}

        {/* PDF Link */}
        {currentJob.pdfUrl && (
          <div className="rounded-lg border border-gray-200 p-4">
            <h2 className="font-semibold text-gray-900 mb-3">Study Notes</h2>
            <a
              href={currentJob.pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
            >
              📄 Download PDF
            </a>
          </div>
        )}

        {/* Notes/Transcript */}
        {(detail?.notes || detail?.transcript) && (
          <div className="rounded-lg border border-gray-200 p-4">
            {detail?.notes && (
              <div className="mb-4">
                <h2 className="font-semibold text-gray-900 mb-3">Notes</h2>
                <div className="prose prose-sm max-w-none text-gray-700 whitespace-pre-wrap leading-relaxed">
                  {detail.notes}
                </div>
              </div>
            )}

            {detail?.transcript && (
              <div>
                <h2 className="font-semibold text-gray-900 mb-3">Transcript</h2>
                <div className="prose prose-sm max-w-none text-gray-700 whitespace-pre-wrap leading-relaxed max-h-96 overflow-y-auto">
                  {detail.transcript}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Processing Status */}
        {currentJob.status !== JOB_STATUS.DONE && currentJob.status !== JOB_STATUS.FAILED && (
          <div className="rounded-lg border border-gray-200 p-4">
            <div className="flex items-center gap-3">
              <LoadingSpinner size="sm" />
              <div>
                <p className="font-medium text-gray-900">Processing</p>
                <p className="text-sm text-gray-500">Your video is being processed...</p>
              </div>
            </div>
          </div>
        )}

        {/* Q&A Section - Only show when complete */}
        {currentJob.status === JOB_STATUS.DONE && (
          <div className="rounded-lg border border-gray-200 p-4">
            <AskQuestion jobId={jobId} />
          </div>
        )}
      </div>
    </div>
  );
}
