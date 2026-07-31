'use client';

import { useState, useRef, useEffect } from 'react';
import { apiClient } from '@/services/api';
import LoadingSpinner from './LoadingSpinner';

interface AskQuestionProps {
  jobId: string;
}

export default function AskQuestion({ jobId }: AskQuestionProps) {
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [answer, setAnswer] = useState<string | null>(null);
  const [sources, setSources] = useState<Array<{ text: string; page?: number }>>([]);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!question.trim()) {
      setError('Please enter a question');
      return;
    }

    setLoading(true);
    setError(null);
    setAnswer(null);
    setSources([]);

    const response = await apiClient.askQuestion(jobId, question);

    if (response.success && response.data) {
      setAnswer(response.data.answer);
      setSources(response.data.sources || []);
      setQuestion('');
      if (textareaRef.current) {
        textareaRef.current.focus();
      }
    } else {
      setError(response.errorMessage || 'Failed to get answer');
    }

    setLoading(false);
  };

  return (
    <div className="w-full">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Ask a Question</h3>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="question" className="block text-sm font-medium text-gray-700 mb-2">
            Your Question
          </label>
          <textarea
            ref={textareaRef}
            id="question"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask anything about the video content..."
            disabled={loading}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            rows={3}
          />
        </div>

        {error && <div className="p-3 rounded-lg bg-red-50 text-red-700 text-sm">{error}</div>}

        <button
          type="submit"
          disabled={loading || !question.trim()}
          className="w-full px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? 'Getting Answer...' : 'Ask Question'}
        </button>
      </form>

      {loading && (
        <div className="mt-6">
          <LoadingSpinner text="Processing your question..." />
        </div>
      )}

      {answer && !loading && (
        <div className="mt-6 space-y-4">
          <div className="p-4 rounded-lg bg-blue-50 border border-blue-200">
            <h4 className="text-sm font-semibold text-gray-900 mb-2">Answer</h4>
            <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">{answer}</p>
          </div>

          {sources.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-sm font-semibold text-gray-900">Sources</h4>
              {sources.map((source, index) => (
                <div key={index} className="p-3 rounded-lg bg-gray-50 border border-gray-200">
                  <p className="text-sm text-gray-700 leading-relaxed">{source.text}</p>
                  {source.page && (
                    <p className="text-xs text-gray-500 mt-1">Page {source.page}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
