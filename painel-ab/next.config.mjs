const hardening = [
  { key: 'Content-Security-Policy', value: "frame-ancestors 'none'; base-uri 'none'; object-src 'none'; form-action 'self'" },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'no-referrer' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' }
];

export default {
  poweredByHeader: false,
  distDir: process.env.AB_BUILD_DIR || '.next-seguranca',
  async headers() { return [{ source: '/:path*', headers: hardening }]; }
};
