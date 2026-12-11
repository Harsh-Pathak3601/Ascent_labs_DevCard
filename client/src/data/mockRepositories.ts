import type { Repository } from '@/types/github';
import { GITHUB_URL } from '@/config/constants';
import { MOCK_USER } from './mockUser';
import { createRandom, hoursAgo } from './random';

const SEEDS: Array<[name: string, description: string, language: string, topics: string[]]> = [
  ['devcard', 'GitHub analytics dashboard that turns commits into a story.', 'TypeScript', ['react', 'analytics', 'github']],
  ['grid-kit', 'Swiss-style layout primitives for editorial interfaces.', 'TypeScript', ['css', 'design-system']],
  ['tinyvm', 'A teaching virtual machine with a 40-instruction bytecode.', 'Rust', ['compiler', 'vm']],
  ['pulse-cli', 'Terminal dashboard for CI pipelines and deploy health.', 'Go', ['cli', 'devops']],
  ['ledgerline', 'Double-entry bookkeeping engine with an event-sourced core.', 'Python', ['finance', 'event-sourcing']],
  ['signal-ui', 'Headless React components with strict accessibility contracts.', 'TypeScript', ['react', 'a11y']],
  ['dotfiles', 'Shell, editor and terminal configuration.', 'Shell', ['zsh', 'neovim']],
  ['heatmap-js', 'Dependency-free calendar heatmaps for the web.', 'JavaScript', ['charts', 'svg']],
  ['quill-parser', 'Incremental Markdown parser with a stable AST.', 'Rust', ['parser', 'markdown']],
  ['atlas-api', 'Typed REST API template with OpenAPI-first workflows.', 'TypeScript', ['api', 'openapi']],
  ['vector-notes', 'Semantic search over local Markdown notes.', 'Python', ['search', 'embeddings']],
  ['kiln', 'Static site generator focused on typography.', 'Go', ['ssg', 'typography']],
  ['regex-lab', 'Interactive regular-expression playground.', 'JavaScript', ['regex', 'playground']],
  ['ferro-http', 'Minimal async HTTP server for embedded Linux.', 'Rust', ['http', 'embedded']],
  ['forms-zod', 'Form schema helpers bridging Zod and React Hook Form.', 'TypeScript', ['forms', 'zod']],
  ['scrape-kit', 'Polite crawler with robots.txt and rate-limit awareness.', 'Python', ['crawler']],
  ['bench-mark', 'Micro-benchmark harness with statistical reporting.', 'Go', ['performance']],
  ['type-trails', 'Advanced TypeScript type-level exercises.', 'TypeScript', ['typescript', 'learning']],
  ['oss-triage', 'Bot that labels and routes incoming GitHub issues.', 'TypeScript', ['bot', 'github']],
  ['pixel-font', 'A 5×7 bitmap font and its rasteriser.', 'Rust', ['font', 'graphics']],
  ['infra-recipes', 'Terraform and shell recipes for small teams.', 'Shell', ['terraform', 'infra']],
  ['metrics-agent', 'Lightweight host metrics collector.', 'Go', ['observability']],
  ['notebook-lint', 'Lint rules for Jupyter notebooks in CI.', 'Python', ['lint', 'jupyter']],
  ['color-ops', 'Perceptual colour maths: OKLCH, contrast and palettes.', 'TypeScript', ['color', 'design']],
  ['wasm-sandbox', 'Run untrusted WebAssembly with resource limits.', 'Rust', ['wasm', 'security']],
  ['ci-snippets', 'Reusable GitHub Actions workflows.', 'Shell', ['ci', 'actions']],
  ['client-portal', 'Private client portal for Fieldwork Labs.', 'TypeScript', ['internal']],
  ['data-pipeline', 'Nightly ETL jobs for the analytics warehouse.', 'Python', ['etl', 'internal']],
  ['design-tokens', 'Private source of truth for brand tokens.', 'JavaScript', ['tokens', 'internal']],
  ['ops-runbooks', 'Incident response runbooks and scripts.', 'Shell', ['ops', 'internal']],
];

const LICENSES = ['MIT', 'Apache-2.0', 'MPL-2.0', null] as const;

function buildRepositories(): Repository[] {
  const random = createRandom(42);
  return SEEDS.map(([name, description, language, topics], index) => {
    const isPrivate = index >= SEEDS.length - 6 || (index > 6 && index % 9 === 0);
    const popularity = Math.max(0.05, 1 - index / SEEDS.length) ** 2;
    const stars = isPrivate ? 0 : Math.round(popularity * random.int(400, 2400));
    const updatedHours = index * random.int(10, 60) + random.int(1, 20);
    return {
      id: `repo-${index + 1}`,
      name,
      fullName: `${MOCK_USER.login}/${name}`,
      description,
      language,
      stars,
      forks: Math.round(stars * random.next() * 0.25),
      openIssues: random.int(0, 24),
      watchers: Math.round(stars * 0.08) + random.int(0, 6),
      visibility: isPrivate ? 'private' : 'public',
      isFork: !isPrivate && random.chance(0.12),
      topics,
      license: isPrivate ? null : random.pick(LICENSES),
      defaultBranch: 'main',
      commitCount: random.int(30, 1600),
      sizeKb: random.int(80, 40_000),
      createdAt: hoursAgo(updatedHours + random.int(2_000, 30_000)),
      updatedAt: hoursAgo(updatedHours),
      url: `${GITHUB_URL}/${MOCK_USER.login}/${name}`,
    };
  });
}

export const MOCK_REPOSITORIES: Repository[] = buildRepositories();
