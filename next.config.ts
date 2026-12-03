import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      // UNC Dominios específicos
      {
        protocol: 'https',
        hostname: 'fcea-unc.edu.py',
      },
      {
        protocol: 'http',
        hostname: 'fcea-unc.edu.py',
      },
      {
        protocol: 'https',
        hostname: 'virtual.fmedicina-unc.edu.py',
      },
      {
        protocol: 'https',
        hostname: 'fhyce.edu.py',
      },
      {
        protocol: 'https',
        hostname: 'www.fhyce.edu.py',
      },
      {
        protocol: 'https',
        hostname: 'fca-unc.edu.py',
      },
      {
        protocol: 'https',
        hostname: 'facet-unc.edu.py',
      },
      {
        protocol: 'https',
        hostname: 'founc.edu.py',
      },
      {
        protocol: 'https',
        hostname: 'www.founc.edu.py',
      },
      // External CDNs
      {
        protocol: 'https',
        hostname: '**.gstatic.com',
      },
      {
        protocol: 'https',
        hostname: '**.amazonaws.com',
      },
      {
        protocol: 'https',
        hostname: '**.cloudinary.com',
      },
      {
        protocol: 'https',
        hostname: '**.fbcdn.net', // Facebook/Instagram CDN
      },
    ],
  },
};

export default nextConfig;
