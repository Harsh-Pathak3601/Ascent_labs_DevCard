import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { createApp } from '../app.js';
import * as githubService from '../modules/github/github.service.js';

describe('DevCard Simplified Public API', () => {
  const app = createApp();

  it('returns healthy status from /api/v1/health', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('ok');
  });

  it('proxies public GitHub bundle from /api/v1/github/:username', async () => {
    vi.spyOn(githubService, 'fetchPublicGithubBundle').mockResolvedValueOnce({
      user: { login: 'torvalds', name: 'Linus Torvalds' },
      repos: [{ id: 1, name: 'linux' }],
      events: [],
      contributions: [{ date: '2026-12-10', count: 4, level: 2 }],
    });

    const res = await request(app).get('/api/v1/github/torvalds');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.login).toBe('torvalds');
    expect(res.body.data.repos).toHaveLength(1);
  });

  it('returns 404 envelope for unknown API routes', async () => {
    const res = await request(app).get('/api/v1/unknown-route');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('RESOURCE_NOT_FOUND');
  });
});
