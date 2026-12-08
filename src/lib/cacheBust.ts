import fs from "fs";
import path from "path";

/**
 * Appends the source file's modification time as a query string so replacing
 * an image under public/ always busts any browser/proxy cache for that URL.
 * Server-only (uses fs) — call from server components, never client ones.
 */
export function cacheBustedSrc(publicPath: string): string {
  try {
    const filePath = path.join(process.cwd(), "public", publicPath);
    const stat = fs.statSync(filePath);
    return `${publicPath}?v=${Math.floor(stat.mtimeMs)}`;
  } catch {
    return publicPath;
  }
}

/**
 * Like cacheBustedSrc, but returns undefined when the file is not in public/.
 * Lets a hero fall back to its placeholder instead of rendering a broken image,
 * and means dropping the file in is all it takes to turn the real photo on.
 * Server-only (uses fs) — call from server components, never client ones.
 */
export function heroImageSrc(publicPath: string): string | undefined {
  try {
    const filePath = path.join(process.cwd(), "public", publicPath);
    const stat = fs.statSync(filePath);
    return `${publicPath}?v=${Math.floor(stat.mtimeMs)}`;
  } catch {
    return undefined;
  }
}
