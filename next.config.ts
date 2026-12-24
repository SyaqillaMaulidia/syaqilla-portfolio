import type { NextConfig } from "next";

const cloud = process.env.CLOUDINARY_CLOUD_NAME?.trim();

const nextConfig: NextConfig = {
  images: {
    remotePatterns: cloud
      ? [{
          protocol: "https",
          hostname: "res.cloudinary.com",
          pathname: `/${cloud}/image/upload/**`,
          search: "",
        }]
      : [],
  },
};

export default nextConfig;
