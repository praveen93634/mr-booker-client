import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Mr. Booker — Home Services Desk",
    short_name: "Mr. Booker",
    description:
      "Operations workspace for home service bookings, technicians, and job tracking.",
    start_url: "/",
    display: "standalone",
    background_color: "#f8f9fa",
    theme_color: "#171717",
  };
}
