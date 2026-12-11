import { beforeEach } from 'vitest';
import { cacheStore } from '../shared/utils/cache.js';

process.env.NODE_ENV = 'test';
process.env.PORT = '4001';
process.env.CLIENT_URL = 'http://localhost:5173';

beforeEach(() => {
  cacheStore.clear();
});
