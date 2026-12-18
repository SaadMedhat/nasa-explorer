import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  images: {
    // la quota gratuita di ottimizzazione immagini di Vercel è finita (402): le immagini NASA
    // si servono direttamente dalle loro sorgenti, che hanno già misure da web
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },
}

export default nextConfig
