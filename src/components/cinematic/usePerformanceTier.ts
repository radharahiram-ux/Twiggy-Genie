"use client";

import { useEffect, useState } from "react";
import { useTheme } from "@/components/ThemeProvider";

export function useCanRender3D(): boolean {
  const { reducedMotion } = useTheme();
  const [capable, setCapable] = useState(false);

  useEffect(() => {
    if (reducedMotion) {
      setCapable(false);
      return;
    }

    try {
      const cores = navigator.hardwareConcurrency ?? 4;
      const canvas = document.createElement("canvas");
      const gl =
        canvas.getContext("webgl2") ||
        canvas.getContext("webgl") ||
        canvas.getContext("experimental-webgl");

      if (!gl || cores <= 2) {
        setCapable(false);
        return;
      }
      setCapable(true);
    } catch {
      setCapable(false);
    }
  }, [reducedMotion]);

  return capable && !reducedMotion;
}
