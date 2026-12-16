export async function register() {
  // Only run periodic lifecycle sweep on self-hosted Node.js servers (never on Vercel, Edge, or tests)
  if (
    process.env.NEXT_RUNTIME !== 'nodejs' ||
    process.env.NODE_ENV === 'test' ||
    process.env.VERCEL === '1' ||
    process.env.DISABLE_INTERNAL_CRON === 'true'
  ) {
    return;
  }

  const globalForCron = globalThis as unknown as {
    __loveStorySweepTimer?: ReturnType<typeof setInterval>;
  };

  if (globalForCron.__loveStorySweepTimer) {
    return;
  }

  const intervalMinutes = Math.max(
    5,
    Number(process.env.SWEEP_INTERVAL_MINUTES || 360) // Default: every 6 hours
  );
  const intervalMs = intervalMinutes * 60 * 1000;

  const executeSweep = async () => {
    try {
      const { runSiteLifecycleSweep } = await import('@/lib/siteLifecycleSweep');
      const res = await runSiteLifecycleSweep();
      if (res.sweptToBackup > 0 || res.sweptToArchive > 0) {
        console.info(
          `[LoveStory Cron] Swept ${res.sweptToBackup} -> EXPIRED_BACKUP, ${res.sweptToArchive} -> ARCHIVED`
        );
      }
    } catch (err) {
      console.warn(
        '[LoveStory Cron] Lifecycle sweep skipped:',
        err instanceof Error ? err.message : err
      );
    }
  };

  // Run an initial sweep 60s after server boot so startup stays fast
  const bootTimer = setTimeout(() => {
    void executeSweep();
  }, 60_000);
  if (typeof bootTimer.unref === 'function') {
    bootTimer.unref();
  }

  const timer = setInterval(() => {
    void executeSweep();
  }, intervalMs);
  if (typeof timer.unref === 'function') {
    timer.unref();
  }
  globalForCron.__loveStorySweepTimer = timer;
}
