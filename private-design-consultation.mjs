/**
 * Netlify fallback for the same endpoint, so the site works whether it is
 * deployed to Vercel (/api/...) or Netlify (via the _redirects rule).
 * Shares the exact same logic and env vars as api/private-design-consultation.js.
 */
import { processSubmission } from '../../api/private-design-consultation.js';

export default async (req) => {
  if (req.method !== 'POST') {
    return Response.json({ ok: false, error: 'Method not allowed' }, { status: 405 });
  }

  let body = {};
  const contentType = req.headers.get('content-type') || '';
  try {
    if (contentType.includes('application/x-www-form-urlencoded')) {
      body = Object.fromEntries(new URLSearchParams(await req.text()));
    } else {
      body = await req.json();
    }
  } catch {
    return Response.json({ ok: false, error: 'Invalid request body.' }, { status: 400 });
  }

  const result = await processSubmission(body);
  return Response.json(result.payload, {
    status: result.status,
    headers: { 'Cache-Control': 'no-store' }
  });
};

export const config = { path: '/api/private-design-consultation' };
