import type { Metadata } from "next";
import "maplibre-gl/dist/maplibre-gl.css";
import "./operations.css";

export const metadata: Metadata = {
  title: "Valencia floods · RescueHealthCheck",
  description: "Copernicus flood observations and a humanitarian response scenario for Valencia.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
