/**
 * Service Worker helpers for this app only.
 * Never touches other apps' caches or service workers on the same origin.
 */

const CACHE_PREFIX = 'daily-password-calculator-';
const SW_URL = './sw.js';

const scopeUrl = () => new URL('./', window.location.href).href;

async function getOwnRegistration(): Promise<ServiceWorkerRegistration | undefined> {
  if (!('serviceWorker' in navigator)) return undefined;
  const reg = await navigator.serviceWorker.getRegistration(scopeUrl());
  return reg && reg.scope === scopeUrl() ? reg : undefined;
}

/** Registers the service worker (production builds only). */
export function registerServiceWorker(): void {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  const register = () => {
    navigator.serviceWorker
      .register(SW_URL, { scope: './', updateViaCache: 'none' })
      .then((reg) => {
        // Check for a new version in the background at launch and whenever the app
        // comes back to the foreground (home-screen apps are often resumed, not relaunched).
        // A new version is only used after it has been downloaded completely.
        let lastCheck = 0;
        const check = () => {
          if (Date.now() - lastCheck < 60_000) return;
          lastCheck = Date.now();
          reg.update().catch(() => {
            /* offline or server unreachable: keep using the current version */
          });
        };
        check();
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'visible') check();
        });
      })
      .catch((err) => console.error('Service Worker registration failed:', err));
  };
  if (document.readyState === 'complete') register();
  else window.addEventListener('load', register, { once: true });
}

/** Waits until the given worker is activated (or fails / times out). */
function waitForActivation(worker: ServiceWorker, timeoutMs: number): Promise<void> {
  return new Promise((resolve) => {
    if (worker.state === 'activated' || worker.state === 'redundant') return resolve();
    const timer = window.setTimeout(resolve, timeoutMs);
    worker.addEventListener('statechange', () => {
      if (worker.state === 'activated' || worker.state === 'redundant') {
        window.clearTimeout(timer);
        resolve();
      }
    });
  });
}

/**
 * 「画面更新 / 最新化」: checks for a new version, waits until it is fully
 * downloaded and active, then reloads. If offline or the update fails,
 * simply reloads the current (cached) version.
 */
export async function updateAndReload(): Promise<void> {
  try {
    const reg = await getOwnRegistration();
    if (reg) {
      await reg.update();
      const worker = reg.installing || reg.waiting;
      if (worker) await waitForActivation(worker, 15000);
    }
  } catch (err) {
    console.warn('Update check failed, reloading current version:', err);
  }
  window.location.reload();
}

/** Recovery: removes only this app's caches and service worker, then reloads. */
export async function recoverAndReload(): Promise<void> {
  try {
    const reg = await getOwnRegistration();
    if (reg) await reg.unregister();
    if ('caches' in window) {
      const keys = await caches.keys();
      await Promise.all(keys.filter((k) => k.startsWith(CACHE_PREFIX)).map((k) => caches.delete(k)));
    }
  } catch (err) {
    console.warn('Recovery cleanup failed:', err);
  }
  window.location.reload();
}
