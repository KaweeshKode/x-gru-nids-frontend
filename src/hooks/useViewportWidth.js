import { useEffect, useState } from "react";

export default function useViewportWidth(defaultWidth = 1280) {
  const [viewportWidth, setViewportWidth] = useState(
    globalThis.window === undefined ? defaultWidth : globalThis.window.innerWidth,
  );

  useEffect(() => {
    const handleResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return viewportWidth;
}
