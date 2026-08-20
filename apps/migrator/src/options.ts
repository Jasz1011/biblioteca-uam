export interface MigrationOptions {
  source: string;
  dryRun: boolean;
  approved: boolean;
  batchSize: number;
  checkpoint?: string;
}

export function parseOptions(args: readonly string[]): MigrationOptions {
  const value = (name: string) => {
    const index = args.indexOf(name);
    return index >= 0 ? args[index + 1] : undefined;
  };
  const batchSize = Number.parseInt(value("--batch-size") ?? "100", 10);
  if (!Number.isInteger(batchSize) || batchSize < 1 || batchSize > 5_000) {
    throw new Error("batch_size_invalid");
  }
  const checkpoint = value("--checkpoint");
  return {
    source: value("--source") ?? "fixture",
    dryRun: args.includes("--dry-run") || !args.includes("--execute"),
    approved: args.includes("--approved"),
    batchSize,
    ...(checkpoint ? { checkpoint } : {})
  };
}

export function assertExecutionSafety(options: MigrationOptions): void {
  if (!options.dryRun && !options.approved) throw new Error("execution_requires_explicit_approval");
  if (!options.dryRun && options.source !== "fixture")
    throw new Error("real_sources_are_not_configured");
}
