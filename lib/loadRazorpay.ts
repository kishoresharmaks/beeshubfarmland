const RAZORPAY_CHECKOUT_SRC = 'https://checkout.razorpay.com/v1/checkout.js';
const RAZORPAY_SCRIPT_TIMEOUT_MS = 12000;

let inFlightLoad: Promise<boolean> | null = null;

/**
 * Ensures the Razorpay Checkout SDK is available on `window.Razorpay`.
 * Preloads when checkout opens and resolves dynamically before online payments.
 */
export function ensureRazorpaySdk(): Promise<boolean> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return Promise.resolve(false);
  }

  if ((window as any).Razorpay) {
    return Promise.resolve(true);
  }

  if (inFlightLoad) {
    return inFlightLoad;
  }

  inFlightLoad = new Promise<boolean>((resolve) => {
    const finish = (ok: boolean) => {
      inFlightLoad = null;
      resolve(ok);
    };

    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${RAZORPAY_CHECKOUT_SRC}"]`
    );

    if (existing?.dataset.razorpayFailed === 'true') {
      existing.remove();
    }

    const script =
      existing && existing.dataset.razorpayFailed !== 'true'
        ? existing
        : Object.assign(document.createElement('script'), {
            src: RAZORPAY_CHECKOUT_SRC,
            async: true,
          });

    const timer = window.setTimeout(() => {
      finish(Boolean((window as any).Razorpay));
    }, RAZORPAY_SCRIPT_TIMEOUT_MS);

    script.addEventListener(
      'load',
      () => {
        window.clearTimeout(timer);
        finish(Boolean((window as any).Razorpay));
      },
      { once: true }
    );
    script.addEventListener(
      'error',
      () => {
        window.clearTimeout(timer);
        script.dataset.razorpayFailed = 'true';
        finish(false);
      },
      { once: true }
    );

    if (!script.isConnected) {
      document.head.appendChild(script);
    }
  });

  return inFlightLoad;
}
