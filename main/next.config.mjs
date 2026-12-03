import path from 'node:path';

/** @type {import('next').NextConfig} */
const repositoryRoot = path.resolve(process.cwd(), '..');

export default {
  devIndicators: false,
  experimental: { serverActions: { bodySizeLimit: '26mb' } },
  outputFileTracingRoot: repositoryRoot,
  turbopack: { root: repositoryRoot },
};
