import serverless from 'serverless-http';
import { createApiApp } from '../../server/app';

const app = createApiApp();
const expressHandler = serverless(app);

export const handler = async (event: any, context: any) => {
  // Ensure paths arriving from Netlify redirects (/api/* or /.netlify/functions/api/*)
  // always reach the Express /api router cleanly.
  const incomingPath = typeof event?.path === 'string' ? event.path : '/';
  let normalizedPath = incomingPath;

  if (normalizedPath.startsWith('/.netlify/functions/api')) {
    const rest = normalizedPath.slice('/.netlify/functions/api'.length);
    normalizedPath = `/api${rest.startsWith('/') ? rest : `/${rest}`}`;
  } else if (!normalizedPath.startsWith('/api')) {
    normalizedPath = `/api${normalizedPath.startsWith('/') ? normalizedPath : `/${normalizedPath}`}`;
  }

  return expressHandler({ ...event, path: normalizedPath }, context);
};
