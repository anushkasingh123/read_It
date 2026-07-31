import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL = process.env.NEXT_PUBLIC_API_BASE_URL || process.env.API_BASE_URL || '';

// In-memory mock store for fallback when backend is unreachable
interface MockJob {
  id: string;
  jobId: string;
  title: string;
  status: 'UPLOADED' | 'DOWNLOADING' | 'EXTRACTING' | 'SUMMARIZING' | 'GENERATING_PDF' | 'DONE' | 'FAILED';
  videoUrl?: string;
  pdfUrl?: string;
  notes?: string;
  transcript?: string;
  createdAt: string;
  updatedAt: string;
}

const mockJobsStore: Map<string, MockJob> = new Map([
  [
    '1',
    {
      id: '1',
      jobId: '1',
      title: 'Introduction to Quantum Physics & Mechanics',
      status: 'DONE',
      videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      pdfUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
      notes: `# Quantum Mechanics Overview\n\n1. **Wave-Particle Duality**: Matter and light exhibit behaviors of both waves and particles.\n2. **Heisenberg Uncertainty Principle**: Position and momentum cannot be simultaneously measured with arbitrary precision.\n3. **Schrödinger Equation**: Describes how the quantum state of a physical system changes over time.\n\n## Key Takeaways\n- Quantum superposition allows states to exist in linear combinations.\n- Entanglement correlates particle states regardless of distance.`,
      transcript: `Welcome to this introduction on quantum physics. Today we will cover wave-particle duality, Heisenberg uncertainty principle, and the fundamental equations governing quantum mechanics...`,
      createdAt: new Date(Date.now() - 3600000).toISOString(),
      updatedAt: new Date(Date.now() - 1800000).toISOString(),
    },
  ],
  [
    '2',
    {
      id: '2',
      jobId: '2',
      title: 'Full Stack Web Development with Spring Boot & Next.js',
      status: 'DONE',
      videoUrl: 'https://example.com/videos/spring-boot-nextjs.mp4',
      pdfUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
      notes: `# Full Stack Web Architecture\n\n- **Frontend**: Next.js 16 with React 19, TypeScript, and Tailwind CSS.\n- **Backend**: Java Spring Boot 3 with RESTful NoteController.\n- **Communication**: REST API over JSON & Multipart FormData.\n- **RAG & Notes**: AI generation and question answering pipeline.`,
      transcript: `In this lecture, we explore connecting a Spring Boot backend with a modern Next.js frontend using REST API endpoints...`,
      createdAt: new Date(Date.now() - 7200000).toISOString(),
      updatedAt: new Date(Date.now() - 5400000).toISOString(),
    },
  ],
]);

let jobCounter = 3;

function getCorsHeaders(origin: string | null) {
  const allowedOrigin = origin && origin.startsWith('http://localhost')
    ? origin
    : 'http://localhost:3000';

  return {
    'Access-Control-Allow-Origin': allowedOrigin,
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Credentials': 'true',
  };
}

async function handleMockFallback(req: NextRequest, slug: string[]): Promise<NextResponse> {
  const path = slug.join('/');
  const method = req.method;

  const corsHeaders = getCorsHeaders(req.headers.get('origin'));

  // 1. POST /upload
  if (method === 'POST' && path === 'upload') {
    const id = String(jobCounter++);
    const urlParams = req.nextUrl.searchParams;
    let title = urlParams.get('title') || '';

    if (!title) {
      try {
        const formData = await req.formData();
        const file = formData.get('file') as File | null;
        title = (formData.get('title') as string) || (file ? file.name.replace(/\.[^/.]+$/, '') : '');
      } catch {
        // fallback
      }
    }
    if (!title) title = `Uploaded Video #${id}`;

    const newJob: MockJob = {
      id,
      jobId: id,
      title,
      status: 'UPLOADED',
      videoUrl: 'https://example.com/uploaded-video.mp4',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    mockJobsStore.set(id, newJob);

    // Simulate async background processing
    setTimeout(() => {
      const job = mockJobsStore.get(id);
      if (job) {
        job.status = 'SUMMARIZING';
        job.updatedAt = new Date().toISOString();
      }
    }, 2500);

    setTimeout(() => {
      const job = mockJobsStore.get(id);
      if (job) {
        job.status = 'DONE';
        job.pdfUrl = 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf';
        job.notes = `# Study Notes for ${job.title}\n\n## Overview\nThis note was automatically generated from your uploaded video.\n\n## Key Concepts\n1. **Main Topic**: Comprehensive analysis of ${job.title}.\n2. **Detailed Point**: Key insights, definitions, and formulas extracted from the video audio.\n3. **Summary**: Clear structured bullet points for fast review and revision.`;
        job.transcript = `Transcript for ${job.title}: Full speech-to-text content transcribed from the uploaded video.`;
        job.updatedAt = new Date().toISOString();
      }
    }, 5000);

    return NextResponse.json(
      {
        id: Number(id),
        jobId: Number(id),
        title: newJob.title,
        status: newJob.status,
        videoUrl: newJob.videoUrl,
        createdAt: newJob.createdAt,
        updatedAt: newJob.updatedAt,
      },
      { status: 202, headers: corsHeaders }
    );
  }

  // 2. POST /link
  if (method === 'POST' && path === 'link') {
    const id = String(jobCounter++);
    let videoUrl = 'https://example.com/video';
    let title = '';

    try {
      const body = await req.json();
      videoUrl = body.url || body.link || videoUrl;
      title = body.title || '';
    } catch {
      // fallback
    }

    if (!title) title = `Linked Video #${id}`;

    const newJob: MockJob = {
      id,
      jobId: id,
      title,
      status: 'UPLOADED',
      videoUrl,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    mockJobsStore.set(id, newJob);

    setTimeout(() => {
      const job = mockJobsStore.get(id);
      if (job) {
        job.status = 'SUMMARIZING';
        job.updatedAt = new Date().toISOString();
      }
    }, 2500);

    setTimeout(() => {
      const job = mockJobsStore.get(id);
      if (job) {
        job.status = 'DONE';
        job.pdfUrl = 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf';
        job.notes = `# Study Notes for ${job.title}\n\n## Overview\nNote generated from URL: ${videoUrl}.\n\n## Summary\n- Essential concepts and highlights summarized accurately.\n- Easy-to-read formatting for effective studying.`;
        job.transcript = `Audio transcript parsed from video stream at ${videoUrl}.`;
        job.updatedAt = new Date().toISOString();
      }
    }, 5000);

    return NextResponse.json(
      {
        id: Number(id),
        jobId: Number(id),
        title: newJob.title,
        status: newJob.status,
        videoUrl: newJob.videoUrl,
        createdAt: newJob.createdAt,
        updatedAt: newJob.updatedAt,
      },
      { status: 202, headers: corsHeaders }
    );
  }

  // 3. GET /all
  if (method === 'GET' && path === 'all') {
    const jobsList = Array.from(mockJobsStore.values()).map((job) => ({
      id: isNaN(Number(job.id)) ? job.id : Number(job.id),
      jobId: isNaN(Number(job.jobId)) ? job.jobId : Number(job.jobId),
      title: job.title,
      status: job.status,
      videoUrl: job.videoUrl,
      pdfUrl: job.pdfUrl,
      createdAt: job.createdAt,
      updatedAt: job.updatedAt,
    }));
    return NextResponse.json(jobsList, { headers: corsHeaders });
  }

  // 4. GET /{id}/detail
  if (method === 'GET' && slug.length === 2 && slug[1] === 'detail') {
    const id = slug[0];
    const job = mockJobsStore.get(id);
    if (!job) {
      return NextResponse.json({ errorMessage: `Job not found for ID: ${id}` }, { status: 404, headers: corsHeaders });
    }
    return NextResponse.json(
      {
        id: isNaN(Number(job.id)) ? job.id : Number(job.id),
        jobId: isNaN(Number(job.jobId)) ? job.jobId : Number(job.jobId),
        title: job.title,
        status: job.status,
        videoUrl: job.videoUrl,
        pdfUrl: job.pdfUrl,
        notes: job.notes,
        transcript: job.transcript,
        createdAt: job.createdAt,
        updatedAt: job.updatedAt,
      },
      { headers: corsHeaders }
    );
  }

  // 5. POST /{id}/ask
  if (method === 'POST' && slug.length === 2 && slug[1] === 'ask') {
    const id = slug[0];
    const job = mockJobsStore.get(id);
    let question = '';

    try {
      const body = await req.json();
      question = body.question || body.prompt || '';
    } catch {
      // fallback
    }

    if (!job) {
      return NextResponse.json({ errorMessage: `Job not found for ID: ${id}` }, { status: 404, headers: corsHeaders });
    }

    return NextResponse.json(
      {
        answer: `Based on the notes for "${job.title}", here is the answer to your question ("${question}"):\n\n` +
          `1. The primary focus of this video section is explaining core principles clearly.\n` +
          `2. According to the transcript notes, the key rule is to structure information into actionable study units.`,
        sources: [
          { text: `Excerpt from ${job.title}: ${job.notes ? job.notes.substring(0, 120) : 'Study notes section 1'}...`, page: 1 },
        ],
      },
      { headers: corsHeaders }
    );
  }

  // 6. GET /{id}
  if (method === 'GET' && slug.length === 1) {
    const id = slug[0];
    const job = mockJobsStore.get(id);
    if (!job) {
      return NextResponse.json({ errorMessage: `Job not found for ID: ${id}` }, { status: 404, headers: corsHeaders });
    }
    return NextResponse.json(
      {
        id: isNaN(Number(job.id)) ? job.id : Number(job.id),
        jobId: isNaN(Number(job.jobId)) ? job.jobId : Number(job.jobId),
        title: job.title,
        status: job.status,
        videoUrl: job.videoUrl,
        pdfUrl: job.pdfUrl,
        createdAt: job.createdAt,
        updatedAt: job.updatedAt,
      },
      { headers: corsHeaders }
    );
  }

  return NextResponse.json({ errorMessage: 'Route not found' }, { status: 404, headers: corsHeaders });
}

async function proxyRequest(req: NextRequest, slug: string[] = []) {
  const path = slug.length > 0 ? slug.join('/') : '';
  const targetUrl = BACKEND_URL
    ? new URL(`/api/notes/${path}${req.nextUrl.search}`, BACKEND_URL)
    : null;

  if (req.method === 'OPTIONS') {
    return new NextResponse(null, {
      status: 204,
      headers: getCorsHeaders(req.headers.get('origin')),
    });
  }

  const headers = new Headers(req.headers);
  headers.delete('host');
  headers.delete('connection');
  headers.delete('content-length');

  let body: BodyInit | undefined;

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    const contentType = req.headers.get('content-type') || '';

    if (contentType.includes('multipart/form-data')) {
      body = await req.formData();
      headers.delete('content-type');
    } else if (contentType.includes('application/json')) {
      body = await req.text();
    } else {
      body = await req.arrayBuffer();
    }
  }

  if (!targetUrl) {
    return NextResponse.json(
      {
        errorMessage: 'Backend URL is not configured. Set NEXT_PUBLIC_API_BASE_URL or API_BASE_URL to your backend service.',
      },
      { status: 502, headers: getCorsHeaders(req.headers.get('origin')) }
    );
  }

  try {
    const response = await fetch(targetUrl, {
      method: req.method,
      headers,
      body,
    });

    const responseHeaders = new Headers(response.headers);
    Object.entries(getCorsHeaders(req.headers.get('origin'))).forEach(([key, value]) => {
      responseHeaders.set(key, value);
    });

    const data = await response.arrayBuffer();

    return new NextResponse(data, {
      status: response.status,
      headers: responseHeaders,
    });
  } catch (error) {
    if (process.env.NODE_ENV === 'production') {
      const message = error instanceof Error ? error.message : 'Backend request failed';
      return NextResponse.json(
        { errorMessage: `Backend request failed: ${message}` },
        { status: 502, headers: getCorsHeaders(req.headers.get('origin')) }
      );
    }

    return handleMockFallback(req, slug);
  }
}

export async function GET(req: NextRequest, context: { params: Promise<{ slug?: string[] }> }) {
  const params = await context.params;
  return proxyRequest(req, params.slug ?? []);
}

export async function POST(req: NextRequest, context: { params: Promise<{ slug?: string[] }> }) {
  const params = await context.params;
  return proxyRequest(req, params.slug ?? []);
}

export async function PUT(req: NextRequest, context: { params: Promise<{ slug?: string[] }> }) {
  const params = await context.params;
  return proxyRequest(req, params.slug ?? []);
}

export async function PATCH(req: NextRequest, context: { params: Promise<{ slug?: string[] }> }) {
  const params = await context.params;
  return proxyRequest(req, params.slug ?? []);
}

export async function DELETE(req: NextRequest, context: { params: Promise<{ slug?: string[] }> }) {
  const params = await context.params;
  return proxyRequest(req, params.slug ?? []);
}

export async function OPTIONS(req: NextRequest) {
  return new NextResponse(null, {
    status: 204,
    headers: getCorsHeaders(req.headers.get('origin')),
  });
}
