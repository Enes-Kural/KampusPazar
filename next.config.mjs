/** @type {import('next').NextConfig} */
export default {
  experimental: { serverActions: { bodySizeLimit: '26mb' } },
  outputFileTracingRoot: process.cwd(),
};
