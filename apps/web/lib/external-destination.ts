export function authorizedRepositoryUrl(value: string, repositoryUrl: string): URL | null {
  try {
    const candidate = new URL(value);
    const repository = new URL(repositoryUrl);
    return candidate.protocol === "https:" &&
      candidate.origin === repository.origin &&
      !candidate.username &&
      !candidate.password
      ? candidate
      : null;
  } catch {
    return null;
  }
}
