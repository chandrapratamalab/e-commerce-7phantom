export const DEMO_ROLE_KEY = "7phantom:demo-role";

/**
 * Only allow same-origin absolute paths as a post-auth destination.
 * Rejects protocol-relative and external URLs.
 */
export function safeNextPath(value?: string | string[]): string {
  const raw = Array.isArray(value) ? value[0] : value;
  if (!raw) return "/";

  const path = raw.trim();
  if (!path.startsWith("/") || path.startsWith("//") || path.startsWith("/\\")) {
    return "/";
  }

  return path;
}

export function withNext(path: string, next: string): string {
  const safeNext = safeNextPath(next);
  return safeNext === "/" ? path : `${path}?next=${encodeURIComponent(safeNext)}`;
}
