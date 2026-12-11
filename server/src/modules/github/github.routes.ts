import { Router } from 'express';
import { z } from 'zod';
import { validateRequest } from '../../middleware/validateRequest.js';
import { asyncHandler, sendSuccess } from '../../shared/utils/response.js';
import { fetchPublicContributionsByYear, fetchPublicGithubBundle } from './github.service.js';

const usernameParams = z.object({
  username: z.string().trim().min(1).max(39),
});

const contributionsQuery = z.object({
  year: z.coerce.number().int().min(2008).max(new Date().getFullYear()).optional(),
});

export const githubRouter = Router();

githubRouter.get(
  '/:username/contributions',
  validateRequest({ params: usernameParams, query: contributionsQuery }),
  asyncHandler(async (req, res) => {
    const { username } = req.params as { username: string };
    const { year } = req.query as { year?: number };
    const contributions = await fetchPublicContributionsByYear(username, year);
    sendSuccess(res, { contributions });
  }),
);

githubRouter.get(
  '/:username',
  validateRequest({ params: usernameParams }),
  asyncHandler(async (req, res) => {
    const { username } = req.params as { username: string };
    const data = await fetchPublicGithubBundle(username);
    sendSuccess(res, data);
  }),
);
