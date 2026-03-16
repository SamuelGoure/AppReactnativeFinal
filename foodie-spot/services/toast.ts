/**
 * Toast service — bridge vers ToastContext.
 *
 * Usage dans un composant React : utiliser directement `useToast()` depuis
 * @/components/toast-provider.
 *
 * Usage hors composant (services, hooks sans contexte) : appeler
 * `toastService.success(...)` après que ToastBridge ait initialisé la ref.
 *
 * L'initialisation est faite automatiquement par <ToastBridge /> monté dans
 * RootLayout (app/_layout.tsx).
 */

import type { ToastContextType, ToastType } from '@/types';

let _ctx: ToastContextType | null = null;

export const setToastContext = (ctx: ToastContextType) => {
    _ctx = ctx;
};

const toastService = {
    success: (message: string, duration?: number) => _ctx?.success(message, duration),
    error: (message: string, duration?: number) => _ctx?.error(message, duration),
    info: (message: string, duration?: number) => _ctx?.info(message, duration),
    warning: (message: string, duration?: number) => _ctx?.warning(message, duration),
    show: (message: string, type: ToastType = 'info', duration?: number) =>
        _ctx?.show(message, type, duration),
};

export default toastService;
