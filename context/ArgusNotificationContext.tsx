import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

export type ArgusVariant = 'CYAN' | 'AMBER' | 'CRIMSON' | 'LIME' | 'COSMIC' | 'BIOHAZARD';

export interface ArgusToastOptions {
    type?: 'info' | 'success' | 'warning' | 'error' | 'cosmic';
    title: string;
    message: string;
    actionLabel?: string;
    onAction?: () => void;
    durationMs?: number;
}

export interface ArgusDialogOptions {
    variant?: ArgusVariant;
    code?: string;
    title: string;
    message: string;
    detailLines?: string[];
    confirmText?: string;
    cancelText?: string;
    secondaryActionLabel?: string;
    onSecondaryAction?: () => void;
    alertOnly?: boolean;
}

interface ActiveDialog {
    options: ArgusDialogOptions;
    resolve: (result: boolean) => void;
}

interface ToastItem extends ArgusToastOptions {
    id: string;
}

interface ArgusNotificationContextValue {
    argusToast: (options: ArgusToastOptions) => void;
    argusAlert: (options: Omit<ArgusDialogOptions, 'alertOnly' | 'cancelText'>) => Promise<void>;
    argusConfirm: (options: Omit<ArgusDialogOptions, 'alertOnly'>) => Promise<boolean>;
}

const ArgusNotificationContext = createContext<ArgusNotificationContextValue | undefined>(undefined);

/**
 * Global bridge so hooks or helper functions outside component trees can invoke ARGUS dialogs
 * without falling back to native browser alert()/confirm().
 */
let globalNotifyBridge: ArgusNotificationContextValue | null = null;

/** Invokes the active ARGUS alert modal if mounted, otherwise resolves silently without native browser popups. */
export const dispatchArgusAlert = (options: Omit<ArgusDialogOptions, 'alertOnly' | 'cancelText'>): Promise<void> => {
    if (globalNotifyBridge) return globalNotifyBridge.argusAlert(options);
    return Promise.resolve();
};

/** Invokes the active ARGUS confirm modal if mounted. */
export const dispatchArgusConfirm = (options: Omit<ArgusDialogOptions, 'alertOnly'>): Promise<boolean> => {
    if (globalNotifyBridge) return globalNotifyBridge.argusConfirm(options);
    return Promise.resolve(false);
};

/** Dispatches a non-blocking ARGUS tactical toast notification. */
export const dispatchArgusToast = (options: ArgusToastOptions): void => {
    if (globalNotifyBridge) globalNotifyBridge.argusToast(options);
};

const VARIANT_STYLES: Record<ArgusVariant, { border: string; headerBg: string; titleText: string; btnClass: string; badge: string }> = {
    CYAN: {
        border: 'border-cyan-500/80 shadow-[0_0_50px_rgba(6,182,212,0.3)]',
        headerBg: 'bg-cyan-950/60 border-cyan-700/60',
        titleText: 'text-cyan-300',
        btnClass: 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 border-cyan-300',
        badge: 'PROTOCOLO ARGUS'
    },
    AMBER: {
        border: 'border-amber-500/85 shadow-[0_0_50px_rgba(245,158,11,0.3)]',
        headerBg: 'bg-amber-950/60 border-amber-700/60',
        titleText: 'text-amber-300',
        btnClass: 'bg-amber-500 hover:bg-amber-400 text-slate-950 border-amber-300',
        badge: 'ADVERTENCIA TÁCTICA'
    },
    CRIMSON: {
        border: 'border-red-500/85 shadow-[0_0_55px_rgba(239,68,68,0.35)]',
        headerBg: 'bg-red-950/60 border-red-700/60',
        titleText: 'text-red-300',
        btnClass: 'bg-red-600 hover:bg-red-500 text-white border-red-400',
        badge: 'ALERTA CRÍTICA'
    },
    LIME: {
        border: 'border-lime-500/80 shadow-[0_0_50px_rgba(132,204,22,0.3)]',
        headerBg: 'bg-lime-950/60 border-lime-700/60',
        titleText: 'text-lime-300',
        btnClass: 'bg-lime-500 hover:bg-lime-400 text-slate-950 border-lime-300',
        badge: 'COLMENA GAMMA'
    },
    COSMIC: {
        border: 'border-fuchsia-500/85 shadow-[0_0_60px_rgba(192,38,211,0.4)]',
        headerBg: 'bg-purple-950/70 border-fuchsia-700/60',
        titleText: 'text-fuchsia-300',
        btnClass: 'bg-fuchsia-600 hover:bg-fuchsia-500 text-white border-fuchsia-300',
        badge: 'NIVEL OMEGA'
    },
    BIOHAZARD: {
        border: 'border-emerald-500/80 shadow-[0_0_50px_rgba(16,185,129,0.3)]',
        headerBg: 'bg-emerald-950/60 border-emerald-700/60',
        titleText: 'text-emerald-300',
        btnClass: 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 border-emerald-300',
        badge: 'LABORATORIO LÁZARO'
    }
};

const TOAST_STYLES: Record<NonNullable<ArgusToastOptions['type']>, string> = {
    info: 'border-cyan-500/75 bg-slate-950/95 text-cyan-100',
    success: 'border-emerald-500/80 bg-emerald-950/95 text-emerald-100',
    warning: 'border-amber-500/85 bg-amber-950/95 text-amber-100',
    error: 'border-red-500/85 bg-red-950/95 text-red-100',
    cosmic: 'border-fuchsia-500/85 bg-purple-950/95 text-fuchsia-100'
};

/**
 * Provider that renders themed ARGUS confirmation/alert modals and stacked tactical toasts
 * via React Portal, eliminating all native browser alert()/confirm() popups.
 */
export const ArgusNotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [activeDialog, setActiveDialog] = useState<ActiveDialog | null>(null);
    const [toasts, setToasts] = useState<ToastItem[]>([]);
    const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

    const dismissToast = useCallback((id: string) => {
        const timer = timersRef.current.get(id);
        if (timer) {
            clearTimeout(timer);
            timersRef.current.delete(id);
        }
        setToasts((prev) => prev.filter((item) => item.id !== id));
    }, []);

    const argusToast = useCallback((options: ArgusToastOptions) => {
        const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
        const duration = options.durationMs ?? 5200;
        setToasts((prev) => [...prev.slice(-3), { ...options, id }]);
        const timer = setTimeout(() => dismissToast(id), duration);
        timersRef.current.set(id, timer);
    }, [dismissToast]);

    const argusConfirm = useCallback((options: Omit<ArgusDialogOptions, 'alertOnly'>): Promise<boolean> => {
        return new Promise<boolean>((resolve) => {
            setActiveDialog({ options: { ...options, alertOnly: false }, resolve });
        });
    }, []);

    const argusAlert = useCallback((options: Omit<ArgusDialogOptions, 'alertOnly' | 'cancelText'>): Promise<void> => {
        return new Promise<void>((resolve) => {
            setActiveDialog({
                options: { ...options, alertOnly: true },
                resolve: () => resolve()
            });
        });
    }, []);

    const closeDialog = useCallback((result: boolean) => {
        setActiveDialog((current) => {
            if (current) current.resolve(result);
            return null;
        });
    }, []);

    useEffect(() => {
        globalNotifyBridge = { argusToast, argusAlert, argusConfirm };
        return () => {
            globalNotifyBridge = null;
        };
    }, [argusToast, argusAlert, argusConfirm]);

    useEffect(() => {
        if (!activeDialog) return;
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                closeDialog(false);
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [activeDialog, closeDialog]);

    const dialogTheme = activeDialog ? VARIANT_STYLES[activeDialog.options.variant || 'CYAN'] : VARIANT_STYLES.CYAN;

    return (
        <ArgusNotificationContext.Provider value={{ argusToast, argusAlert, argusConfirm }}>
            {children}

            {activeDialog && createPortal(
                <div
                    className="fixed inset-0 z-[1100] flex items-center justify-center bg-slate-950/82 p-4 backdrop-blur-md animate-fade-in"
                    role="dialog"
                    aria-modal="true"
                    aria-label={activeDialog.options.title}
                    onClick={() => closeDialog(false)}
                >
                    <div
                        className={`relative w-full max-w-lg overflow-hidden rounded-sm border-2 bg-slate-950 font-mono ${dialogTheme.border}`}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className={`flex items-center justify-between border-b px-5 py-3 ${dialogTheme.headerBg}`}>
                            <span className={`text-[10px] font-black uppercase tracking-[0.25em] ${dialogTheme.titleText}`}>
                                // {activeDialog.options.code || dialogTheme.badge}
                            </span>
                            <button
                                type="button"
                                onClick={() => closeDialog(false)}
                                className="px-2 py-0.5 text-xs font-bold text-slate-400 hover:text-white"
                                aria-label="Cerrar"
                            >
                                ✕
                            </button>
                        </div>

                        <div className="p-6 space-y-4">
                            <h3 className={`text-lg font-black uppercase tracking-wider ${dialogTheme.titleText}`}>
                                {activeDialog.options.title}
                            </h3>
                            <p className="font-sans text-sm leading-relaxed text-slate-200 whitespace-pre-line">
                                {activeDialog.options.message}
                            </p>

                            {activeDialog.options.detailLines && activeDialog.options.detailLines.length > 0 && (
                                <ul className="space-y-1.5 border border-slate-800 bg-slate-900/70 p-3.5 text-xs text-slate-300 rounded-sm">
                                    {activeDialog.options.detailLines.map((line, idx) => (
                                        <li key={idx} className="flex gap-2">
                                            <span className={dialogTheme.titleText}>▸</span>
                                            <span>{line}</span>
                                        </li>
                                    ))}
                                </ul>
                            )}

                            <div className="flex flex-wrap justify-end gap-2.5 pt-2 border-t border-slate-800/80">
                                {!activeDialog.options.alertOnly && (
                                    <button
                                        type="button"
                                        onClick={() => closeDialog(false)}
                                        className="px-4 py-2 border border-slate-700 bg-slate-900 text-[11px] font-black uppercase tracking-widest text-slate-300 hover:bg-slate-800 hover:text-white transition-colors rounded-sm"
                                    >
                                        {activeDialog.options.cancelText || 'CANCELAR'}
                                    </button>
                                )}
                                {activeDialog.options.secondaryActionLabel && activeDialog.options.onSecondaryAction && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            const fn = activeDialog.options.onSecondaryAction;
                                            closeDialog(false);
                                            if (fn) fn();
                                        }}
                                        className="px-4 py-2 border border-cyan-500/70 bg-cyan-950/50 text-[11px] font-black uppercase tracking-widest text-cyan-200 hover:bg-cyan-400 hover:text-black transition-colors rounded-sm"
                                    >
                                        {activeDialog.options.secondaryActionLabel}
                                    </button>
                                )}
                                <button
                                    type="button"
                                    onClick={() => closeDialog(true)}
                                    className={`px-5 py-2 border text-[11px] font-black uppercase tracking-widest transition-all rounded-sm ${dialogTheme.btnClass}`}
                                >
                                    {activeDialog.options.confirmText || (activeDialog.options.alertOnly ? 'ENTENDIDO' : 'CONFIRMAR')}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>,
                document.body
            )}

            {toasts.length > 0 && createPortal(
                <div className="fixed bottom-11 right-4 z-[1050] flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)] pointer-events-none">
                    {toasts.map((toast) => (
                        <div
                            key={toast.id}
                            className={`pointer-events-auto border-l-4 border px-4 py-3 shadow-2xl backdrop-blur-md rounded-sm font-mono animate-fade-in ${TOAST_STYLES[toast.type || 'info']}`}
                        >
                            <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                    <div className="text-[10px] font-black uppercase tracking-[0.2em]">
                                        {toast.title}
                                    </div>
                                    <p className="mt-1 font-sans text-xs leading-snug opacity-95">
                                        {toast.message}
                                    </p>
                                    {toast.actionLabel && toast.onAction && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                const fn = toast.onAction;
                                                dismissToast(toast.id);
                                                if (fn) fn();
                                            }}
                                            className="mt-2 px-2.5 py-1 border border-current text-[9px] font-black uppercase tracking-widest hover:bg-white/10 transition-colors"
                                        >
                                            {toast.actionLabel}
                                        </button>
                                    )}
                                </div>
                                <button
                                    type="button"
                                    onClick={() => dismissToast(toast.id)}
                                    className="text-xs opacity-60 hover:opacity-100 shrink-0"
                                    aria-label="Cerrar aviso"
                                >
                                    ✕
                                </button>
                            </div>
                        </div>
                    ))}
                </div>,
                document.body
            )}
        </ArgusNotificationContext.Provider>
    );
};

/** Hook returning ARGUS notification helpers (`argusToast`, `argusAlert`, `argusConfirm`). */
export const useArgusNotify = (): ArgusNotificationContextValue => {
    const ctx = useContext(ArgusNotificationContext);
    if (!ctx) {
        throw new Error('useArgusNotify must be used within ArgusNotificationProvider');
    }
    return ctx;
};
