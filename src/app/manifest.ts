import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return { name: "Onward", short_name: "Onward", description: "The arrivals board for your new life", start_url: "/app", display: "standalone", background_color: "#eff4f5", theme_color: "#0e3440", icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }] };
}
