/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: 'standalone',
  experimental: {
    serverActions: {
      bodySizeLimit: '10mb',
    },
  },
  // Для работы с файлами в standalone режиме
  serverExternalPackages: ['pg', 'pgvector', 'pdf-parse', 'mammoth'],
}

module.exports = nextConfig

