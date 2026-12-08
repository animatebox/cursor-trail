"use client";

/**
 * AnimateBox.dev — Cursor Trail (React)
 * https://animatebox.dev
 *
 * Soft lerped pointer trail. Thin client wrapper around createCursorTrail.
 * Default color #ffffff for dark backgrounds; pass color="#000000" on light UIs.
 * © AnimateBox.dev — free / licensed use per product terms.
 */

import { useEffect } from "react";
import { createCursorTrail } from "./cursor-trail.js";
import "./CursorTrail.css";

/**
 * @param {{
 *   count?: number,
 *   size?: number,
 *   color?: string,
 *   lag?: number,
 *   fade?: number,
 * }} props
 */
export function CursorTrail({
  count = 12,
  size = 10,
  color = "#ffffff",
  lag = 0.28,
  fade = 0.85,
} = {}) {
  useEffect(() => {
    const instance = createCursorTrail(document.body, {
      count,
      size,
      color,
      lag,
      fade,
    });

    return () => instance.destroy();
  }, [count, size, color, lag, fade]);

  return null;
}

export default CursorTrail;
