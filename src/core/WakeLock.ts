/**
 * WakeLockManager — Prevents screen auto-dim during play.
 * Acquired on "Enter the Fog" click, re-acquired on visibility change.
 */
export class WakeLockManager {
  private sentinel: WakeLockSentinel | null = null;

  async acquire(): Promise<void> {
    if (!('wakeLock' in navigator)) return;
    try {
      this.sentinel = await navigator.wakeLock.request('screen');
      this.sentinel.addEventListener('release', () => {
        this.sentinel = null;
      });

      // Re-acquire when tab becomes visible again
      document.addEventListener('visibilitychange', this.onVisibilityChange);
    } catch (err) {
      console.warn('WakeLock: acquire failed', err);
    }
  }

  release(): void {
    this.sentinel?.release();
    this.sentinel = null;
    document.removeEventListener('visibilitychange', this.onVisibilityChange);
  }

  private onVisibilityChange = async () => {
    if (document.visibilityState === 'visible' && !this.sentinel) {
      try {
        this.sentinel = await navigator.wakeLock.request('screen');
      } catch { /* silent */ }
    }
  };
}
