/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [
      {
        source: '/favorites',
        destination: '/wishlist',
        permanent: true,
      },
      {
        source: '/favourites',
        destination: '/wishlist',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
