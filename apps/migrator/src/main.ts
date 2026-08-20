#!/usr/bin/env node
import { createLogger } from "@biblioteca-uam/observability";
import { assertExecutionSafety, parseOptions } from "./options.js";

const logger = createLogger("migrator");
const options = parseOptions(process.argv.slice(2));
assertExecutionSafety(options);

logger.info(
  {
    source: options.source,
    mode: options.dryRun ? "dry-run" : "execute",
    batchSize: options.batchSize,
    checkpoint: options.checkpoint ?? null,
    created: 0,
    updated: 0,
    skipped: 0,
    rejected: 0,
    message:
      "No hay fuentes reales configuradas; scaffold listo para mapeo y conciliación autorizados"
  },
  "migration report"
);
