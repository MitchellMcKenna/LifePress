/**
 * Thin queue abstraction over pg-boss so a Redis/BullMQ driver can be swapped
 * in at hosted scale without touching job code.
 */
import { PgBoss } from "pg-boss";

export interface JobQueue {
  /** Enqueue a job. Options subset kept intentionally small. */
  send(
    name: string,
    data: object,
    opts?: { singletonKey?: string; startAfter?: number; retryLimit?: number },
  ): Promise<void>;
  /** Register a handler; each invocation receives one job's data. */
  work<T extends object>(name: string, handler: (data: T) => Promise<void>): Promise<void>;
  /** Register a cron schedule that enqueues `name` with `data`. */
  schedule(name: string, cron: string, data?: object): Promise<void>;
  start(): Promise<void>;
  stop(): Promise<void>;
}

export function createQueue(databaseUrl: string): JobQueue {
  const boss = new PgBoss({ connectionString: databaseUrl, schema: "pgboss" });
  boss.on("error", (err) => console.error("[queue] pg-boss error", err));

  return {
    async start() {
      await boss.start();
    },
    async stop() {
      await boss.stop();
    },
    async send(name, data, opts) {
      await boss.createQueue(name).catch(() => {});
      await boss.send(name, data, {
        ...(opts?.singletonKey ? { singletonKey: opts.singletonKey } : {}),
        ...(opts?.startAfter !== undefined ? { startAfter: opts.startAfter } : {}),
        retryLimit: opts?.retryLimit ?? 3,
        retryBackoff: true,
      });
    },
    async work<T extends object>(name: string, handler: (data: T) => Promise<void>) {
      await boss.createQueue(name).catch(() => {});
      await boss.work<T>(name, async (jobs: { data: T }[]) => {
        for (const job of jobs) {
          await handler(job.data);
        }
      });
    },
    async schedule(name, cron, data) {
      await boss.createQueue(name).catch(() => {});
      await boss.schedule(name, cron, data ?? {});
    },
  };
}
