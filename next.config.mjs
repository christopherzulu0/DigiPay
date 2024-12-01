/** @type {import('next').NextConfig} */
const nextConfig = {
    reactStrictMode: true,
    typescript: {
        // !! WARN !!
        // Dangerously allow production builds to successfully complete even if
        // your project has type errors.
        // !! WARN !!
        ignoreBuildErrors: true,
        // Experimental:{
        //   appDir: true,
        // },
      },
      images: {
        domains: ["uploadthing.com", "utfs.io"],
      },
};

export default nextConfig;
