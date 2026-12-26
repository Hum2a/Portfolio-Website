/**
 * Encode a public path for use in src/href while preserving `/` separators.
 * Handles spaces and other special characters in filenames.
 */
export function encodePublicPath(path: string): string {
  if (!path) return path;
  return path
    .split('/')
    .map((segment) => (segment ? encodeURIComponent(segment) : ''))
    .join('/');
}
