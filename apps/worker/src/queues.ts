export const queueNames = ["content-indexing", "integration-sync", "notifications"] as const;
export type QueueName = (typeof queueNames)[number];

export function isAllowedQueue(value: string): value is QueueName {
  return queueNames.includes(value as QueueName);
}
