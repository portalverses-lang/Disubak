/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Security Headers & Permissions-Policy untuk mendukung Geolocation API di atas HTTPS
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            // Mengizinkan akses GPS Geolocation hanya untuk origin aplikasi ini sendiri (self)
            value: 'geolocation=(self), camera=(), microphone=()',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
        ],
      },
    ];
  },
};

export default nextConfig;

