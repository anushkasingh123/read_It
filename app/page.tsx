'use client';

import { useState } from 'react';
import type { UploadResponse } from '@/services/api';
import JobForm from '@/components/JobForm';
import JobDetail from '@/components/JobDetail';
import PreviousJobs from '@/components/PreviousJobs';

type ActiveTab = 'create' | 'browse';
type ViewMode = 'tabs' | 'detail';

export default function Home() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('create');
  const [viewMode, setViewMode] = useState<ViewMode>('tabs');
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [currentJob, setCurrentJob] = useState<{ id: string; response: UploadResponse } | null>(
    null,
  );

  const handleJobCreated = (jobId: string, response: UploadResponse) => {
    setCurrentJob({ id: jobId, response });
  };

  const handleSelectJob = (jobId: string) => {
    setSelectedJobId(jobId);
    setViewMode('detail');
  };

  const handleBackToTabs = () => {
    setViewMode('tabs');
    setSelectedJobId(null);
  };

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold text-gray-900">readIt</h1>
          <p className="text-gray-600 mt-2">
            Transform videos into study notes with AI-powered summaries and Q&A
          </p>
        </div>
      </header>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {/* Detail View */}
        {viewMode === 'detail' && selectedJobId && (
          <JobDetail jobId={selectedJobId} onBack={handleBackToTabs} />
        )}

        {/* Tabs View */}
        {viewMode === 'tabs' && (
          <>
            {/* Tab Navigation */}
            <div className="flex gap-0 border-b border-gray-200 mb-8">
              <button
                onClick={() => setActiveTab('create')}
                className={`px-4 py-3 font-medium text-sm border-b-2 transition-colors ${
                  activeTab === 'create'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                Create Notes
              </button>
              <button
                onClick={() => setActiveTab('browse')}
                className={`px-4 py-3 font-medium text-sm border-b-2 transition-colors ${
                  activeTab === 'browse'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                Browse Previous
              </button>
            </div>

            {/* Create Notes Tab */}
            {activeTab === 'create' && (
              <div className="space-y-8">
                {/* Form Section */}
                <section>
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">Upload or Link Video</h2>
                  <div className="bg-white rounded-lg border border-gray-200 p-8">
                    <JobForm onJobCreated={handleJobCreated} />
                  </div>
                </section>

                {/* Active Job Section */}
                {currentJob && (
                  <section>
                    <h2 className="text-2xl font-bold text-gray-900 mb-6">Current Job</h2>
                    <div className="bg-white rounded-lg border border-gray-200 p-8">
                      <JobDetail jobId={currentJob.id} />
                    </div>
                  </section>
                )}
              </div>
            )}

            {/* Browse Previous Tab */}
            {activeTab === 'browse' && (
              <section>
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Your Previous Jobs</h2>
                <div className="bg-white rounded-lg border border-gray-200 p-6">
                  <PreviousJobs onSelectJob={handleSelectJob} />
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </main>
  );
}
