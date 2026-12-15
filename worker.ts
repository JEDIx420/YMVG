// @ts-ignore - generated at build time by opennextjs-cloudflare
import openNextWorker, {
  DOQueueHandler,
  DOShardedTagCache,
  BucketCachePurge,
} from "./.open-next/worker.js";

import { preserveHtml } from "./lib/html-cache";

export { DOQueueHandler, DOShardedTagCache, BucketCachePurge };

interface Env {
  CRON_SECRET?: string;
  [key: string]: unknown;
}

const worker = {
  async fetch(...args: Parameters<typeof openNextWorker.fetch>) {
    return preserveHtml(await openNextWorker.fetch(...args));
  },

  async scheduled(
    _controller: { scheduledTime: number; cron: string },
    env: Env,
    ctx: { waitUntil: (promise: Promise<unknown>) => void }
  ) {
    const cronSecret = env.CRON_SECRET;
    if (!cronSecret) {
      console.error("CRON_SECRET is not set; skipping email queue drain.");
      return;
    }

    const req = new Request("https://ysmenswir-v.com/api/cron/drain-email-queue", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${cronSecret}`,
      },
    });

    ctx.waitUntil(
      openNextWorker.fetch(req, env, ctx).then(async (res: Response) => {
        const text = await res.text();
        console.log("Email queue drain result:", res.status, text);
      })
    );
  },
};

export default worker;
