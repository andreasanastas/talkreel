import React from "react";
import { Img, staticFile } from "remotion";

// Renders a brand logo from public/. Copy your brand's logo file out of
// brands/<id>/ into public/ first (Remotion's staticFile resolves public/).
// Use a real SVG/PNG — never a hand-drawn inline approximation of a logo.

interface BrandLogoProps {
  /** Filename inside public/, e.g. "example-logo.svg". */
  src: string;
  size: number;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ src, size }) => (
  <Img
    src={staticFile(src)}
    style={{ width: size, height: size, objectFit: "contain" }}
  />
);
