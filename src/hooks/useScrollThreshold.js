import { useEffect, useState } from "react";

export default function useScrollThreshold(threshold = 280) {
  const [crossed, setCrossed] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > threshold) {
        setCrossed(true);
      } else {
        setCrossed(false);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [threshold]);

  return crossed;
}
