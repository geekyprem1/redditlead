/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**.redd.it" },
      { protocol: "https", hostname: "**.redditmedia.com" },
      { protocol: "https", hostname: "styles.redditmedia.com" },
    ],
  },
};

export default nextConfig;
