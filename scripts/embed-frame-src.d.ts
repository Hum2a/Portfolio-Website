export function embeddableLiveOrigins(
  projects: Array<{ id?: string; embeddable?: boolean; liveUrl?: string }>
): string[];

export function loadEmbeddableLiveOrigins(projectsPath?: string): string[];

export function applyEmbedFrameSrc(csp: string, origins: string[]): string;
