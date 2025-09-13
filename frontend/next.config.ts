import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ['http://10.10.28.250:3000'],
  webpack: (config, { isServer }) => {
    // Handle tesseract.js for client-side usage
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        path: false,
        crypto: false,
      };
    }
    
    // Exclude tesseract.js from server-side bundling
    config.externals = config.externals || [];
    if (isServer) {
      config.externals.push('tesseract.js');
    }
    
    return config;
  },
  
  // Turbopack configuration
  experimental: {
    turbo: {
      rules: {
        '*.wasm': {
          loaders: ['file-loader'],
          as: '*.wasm',
        },
      },
      resolveAlias: {
        'tesseract.js': 'tesseract.js/dist/tesseract.min.js',
      },
    },
  },
};

export default nextConfig;
