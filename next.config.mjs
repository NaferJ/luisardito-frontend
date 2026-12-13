const umamiWebsiteId = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID
const umamiUpstream = process.env.UMAMI_UPSTREAM

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
      {
        protocol: 'https',
        hostname: '*.cloudinary.com',
      },
      {
        protocol: 'https',
        hostname: 'kick.com',
      },
      {
        protocol: 'https',
        hostname: '*.kick.com',
      },
    ],
  },
  async rewrites() {
    const shopHostRewrites = [
      {
        source: '/:lang(en|es)/shop/:path*',
        has: [{ type: 'host', value: 'shop.luisardito.com' }],
        destination: '/:lang/shop/:path*',
      },
      {
        source: '/:lang(en|es)/shop',
        has: [{ type: 'host', value: 'shop.luisardito.com' }],
        destination: '/:lang/shop',
      },
      {
        source: '/:lang(en|es)/:path*',
        has: [{ type: 'host', value: 'shop.luisardito.com' }],
        destination: '/:lang/shop/:path*',
      },
      {
        source: '/:lang(en|es)',
        has: [{ type: 'host', value: 'shop.luisardito.com' }],
        destination: '/:lang/shop',
      },
      {
        source: '/shop/:path*',
        has: [{ type: 'host', value: 'shop.luisardito.com' }],
        destination: '/shop/:path*',
      },
      {
        source: '/shop',
        has: [{ type: 'host', value: 'shop.luisardito.com' }],
        destination: '/shop',
      },
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'shop.luisardito.com' }],
        destination: '/shop/:path*',
      },
    ]
    if (!umamiWebsiteId) {
      return shopHostRewrites
    }
    if (!umamiUpstream) {
      throw new Error('UMAMI_UPSTREAM must be set when NEXT_PUBLIC_UMAMI_WEBSITE_ID is set.')
    }
    return {
      beforeFiles: [
        {
          source: '/u/script.js',
          destination: new URL('/script.js', umamiUpstream).href,
        },
        {
          source: '/u/api/send',
          destination: new URL('/api/send', umamiUpstream).href,
        },
      ],
      afterFiles: shopHostRewrites,
    }
  },
}

export default nextConfig
