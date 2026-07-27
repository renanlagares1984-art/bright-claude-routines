/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  // Gera um build "standalone" (server + apenas os node_modules usados) —
  // usado pela imagem Docker (ver Dockerfile) para uma imagem final pequena.
  output: "standalone",
};

export default nextConfig;
