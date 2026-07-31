'use client';

import { useState } from 'react';
import { apiClient, type UploadResponse } from '@/services/api';
import LoadingSpinner from './LoadingSpinner';

interface JobFormProps {
  onJobCreated?: (jobId: string, response: UploadResponse) => void;
}

type Tab = 'upload' | 'link';

export default function JobForm({ onJobCreated }: JobFormProps) {
  const [activeTab, setActiveTab] = useState<Tab>('upload');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Upload tab state
  const [file, setFile] = useState<File | null>(null);
  const [uploadTitle, setUploadTitle] = useState('');

  // Link tab state
  const [videoUrl, setVideoUrl] = useState('');
  const [linkTitle, setLinkTitle] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      setFile(e.target.files[0]);
      setError(null);
    }
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!file) {
      setError('Please select a video file');
      return;
    }

    setLoading(true);
    const response = await apiClient.uploadVideo(file, uploadTitle || undefined);

    if (response.success && response.data) {
      setSuccess('Video uploaded successfully! Processing has started.');
      setFile(null);
      setUploadTitle('');
      onJobCreated?.(response.data.jobId, response.data);
    } else {
      setError(response.errorMessage || 'Failed to upload video');
    }

    setLoading(false);
  };

  const handleLinkSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!videoUrl.trim()) {
      setError('Please enter a video URL');
      return;
    }

    // Basic URL validation
    try {
      new URL(videoUrl);
    } catch {
      setError('Please enter a valid URL');
      return;
    }

    setLoading(true);
    const response = await apiClient.submitVideoLink(videoUrl, linkTitle || undefined);

    if (response.success && response.data) {
      setSuccess('Video link submitted successfully! Processing has started.');
      setVideoUrl('');
      setLinkTitle('');
      onJobCreated?.(response.data.jobId, response.data);
    } else {
      setError(response.errorMessage || 'Failed to submit video link');
    }

    setLoading(false);
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* Tabs */}
      <div className="flex gap-0 border-b border-gray-200 mb-6">
        <button
          onClick={() => {
            setActiveTab('upload');
            setError(null);
            setSuccess(null);
          }}
          className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${
            activeTab === 'upload'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          Upload Video
        </button>
        <button
          onClick={() => {
            setActiveTab('link');
            setError(null);
            setSuccess(null);
          }}
          className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${
            activeTab === 'link'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          Submit Link
        </button>
      </div>

      {/* Upload Tab */}
      {activeTab === 'upload' && (
        <form onSubmit={handleUploadSubmit} className="space-y-4">
          <div>
            <label htmlFor="file-input" className="block text-sm font-medium text-gray-700 mb-2">
              Video File
            </label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
              <input
                id="file-input"
                type="file"
                accept="video/*"
                onChange={handleFileChange}
                className="hidden"
                disabled={loading}
              />
              <label htmlFor="file-input" className="cursor-pointer">
                {file ? (
                  <div className="text-sm">
                    <p className="font-medium text-gray-900">{file.name}</p>
                    <p className="text-gray-500">
                      {(file.size / (1024 * 1024)).toFixed(2)} MB
                    </p>
                  </div>
                ) : (
                  <div className="text-sm">
                    <p className="font-medium text-gray-900">Click to select a video</p>
                    <p className="text-gray-500">or drag and drop</p>
                  </div>
                )}
              </label>
            </div>
          </div>

          <div>
            <label htmlFor="upload-title" className="block text-sm font-medium text-gray-700 mb-2">
              Title (optional)
            </label>
            <input
              id="upload-title"
              type="text"
              value={uploadTitle}
              onChange={(e) => setUploadTitle(e.target.value)}
              placeholder="e.g., Physics 101 Lecture"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={loading}
            />
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-red-50 text-red-700 text-sm">{error}</div>
          )}

          {success && (
            <div className="p-3 rounded-lg bg-green-50 text-green-700 text-sm">{success}</div>
          )}

          <button
            type="submit"
            disabled={loading || !file}
            className="w-full px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? 'Uploading...' : 'Upload Video'}
          </button>
        </form>
      )}

      {/* Link Tab */}
      {activeTab === 'link' && (
        <form onSubmit={handleLinkSubmit} className="space-y-4">
          <div>
            <label htmlFor="video-url" className="block text-sm font-medium text-gray-700 mb-2">
              Video URL
            </label>
            <input
              id="video-url"
              type="url"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder="https://example.com/video.mp4"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={loading}
            />
          </div>

          <div>
            <label htmlFor="link-title" className="block text-sm font-medium text-gray-700 mb-2">
              Title (optional)
            </label>
            <input
              id="link-title"
              type="text"
              value={linkTitle}
              onChange={(e) => setLinkTitle(e.target.value)}
              placeholder="e.g., Physics 101 Lecture"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={loading}
            />
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-red-50 text-red-700 text-sm">{error}</div>
          )}

          {success && (
            <div className="p-3 rounded-lg bg-green-50 text-green-700 text-sm">{success}</div>
          )}

          <button
            type="submit"
            disabled={loading || !videoUrl.trim()}
            className="w-full px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? 'Submitting...' : 'Submit Link'}
          </button>
        </form>
      )}
    </div>
  );
}
