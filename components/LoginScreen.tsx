import React, { useEffect, useRef, useState } from 'react';
import { translations, Language } from '../translations';
import { signInWithGoogle } from '../services/authService';
import { firebaseReady } from '../firebaseConfig';
import { getLoginAccessConfig } from '../services/accessControlService';
import { GITHUB_SHIELD_LOGO_URL } from '../services/characterGithubImageService';
import { LoginAccessMode } from '../types';

interface LoginScreenProps {
    onLocalAccess: () => void;
    language: Language;
    setLanguage: (lang: Language) => void;
    authError?: string | null;
    onClearAuthError?: () => void;
}

/**
 * Full-screen ARGUS biometric access portal featuring the official Contagio Cero key art
 * in a split cinematic layout (desktop) and stacked tactical card (mobile/tablet).
 */
export const LoginScreen: React.FC<LoginScreenProps> = ({
    onLocalAccess,
    language,
    setLanguage,
    authError,
    onClearAuthError,
}) => {
    const [scanning, setScanning] = useState(false);
    const [scanProgress, setScanProgress] = useState(0);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [activeMode, setActiveMode] = useState<'account' | 'local' | null>(null);
    const [accessMode, setAccessMode] = useState<LoginAccessMode>('PUBLIC');

    const timersRef = useRef<number[]>([]);
    const t = translations[language];
    const accountReady = firebaseReady;

    const clearPendingTimers = () => {
        timersRef.current.forEach((id) => window.clearTimeout(id));
        timersRef.current = [];
    };

    useEffect(() => {
        return () => {
            clearPendingTimers();
        };
    }, []);

    useEffect(() => {
        if (authError) {
            setError(authError);
            if (onClearAuthError) {
                onClearAuthError();
            }
        }
    }, [authError, onClearAuthError]);

    useEffect(() => {
        let mounted = true;

        getLoginAccessConfig()
            .then((config) => {
                if (mounted) {
                    setAccessMode(config.mode);
                }
            })
            .catch(() => {
                if (mounted) {
                    setAccessMode('DEVELOPMENT');
                }
            });

        return () => {
            mounted = false;
        };
    }, []);

    const handleScan = async () => {
        if (!accountReady) {
            setError(t.login.accessUnavailable);
            return;
        }

        clearPendingTimers();
        setActiveMode('account');
        setScanning(true);
        setScanProgress(18);
        setError(null);
        if (onClearAuthError) {
            onClearAuthError();
        }

        // Advance telemetry bar smoothly while OAuth popup runs
        const progressTimer = window.setTimeout(() => setScanProgress(78), 120);
        timersRef.current.push(progressTimer);

        try {
            const signedUser = await signInWithGoogle();
            if (signedUser) {
                setScanProgress(100);
                setScanning(false);
                setSuccess(true);
            } else {
                setScanning(false);
                setScanProgress(0);
            }
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : t.login.error;
            setScanning(false);
            setScanProgress(0);
            setError(message || t.login.error);
        }
    };

    const handleLocalAccess = () => {
        clearPendingTimers();
        setActiveMode('local');
        setScanning(true);
        setScanProgress(22);
        setError(null);
        if (onClearAuthError) {
            onClearAuthError();
        }

        const t1 = window.setTimeout(() => setScanProgress(100), 90);
        const t2 = window.setTimeout(() => {
            setSuccess(true);
            const t3 = window.setTimeout(() => {
                onLocalAccess();
            }, 340);
            timersRef.current.push(t3);
        }, 680);

        timersRef.current.push(t1, t2);
    };

    const statusBadgeText = !accountReady
        ? (language === 'es' ? 'MODO LOCAL ACTIVO' : 'LOCAL MODE READY')
        : accessMode === 'PUBLIC'
            ? (language === 'es' ? 'RED ARGUS · EN LÍNEA' : 'ARGUS NET · ONLINE')
            : (language === 'es' ? 'ACCESO VERIFICADO' : 'VERIFIED ACCESS');

    const scanPhaseLabel = activeMode === 'local'
        ? (language === 'es' ? 'INICIANDO SESIÓN LOCAL...' : 'INITIALIZING LOCAL SESSION...')
        : (language === 'es' ? 'VERIFICANDO CREDENCIAL GOOGLE...' : 'VERIFYING GOOGLE CREDENTIAL...');

    return (
        <div className="fixed inset-0 z-50 bg-[#030712] text-cyan-400 font-sans overflow-y-auto lg:overflow-hidden">
            {/* Subtle full-bleed ambient glow */}
            <div
                aria-hidden="true"
                className="pointer-events-none fixed inset-0 opacity-30"
                style={{
                    backgroundImage:
                        'radial-gradient(circle at 25% 30%, rgba(6,182,212,0.16), transparent 55%), radial-gradient(circle at 80% 75%, rgba(16,185,129,0.10), transparent 50%)',
                }}
            />

            <div className="relative z-10 min-h-full lg:h-full grid grid-cols-1 lg:grid-cols-12">
                {/* LEFT COLUMN: Official Contagio Cero Key Art Showcase */}
                <section className="relative lg:col-span-7 min-h-[260px] sm:min-h-[340px] lg:min-h-full overflow-hidden border-b lg:border-b-0 lg:border-r border-cyan-500/20 bg-slate-950 flex flex-col justify-between">
                    <img
                        src="/images/cover-contagio-cero.jpg"
                        alt="Marvel Zombies: Contagio Cero — Proyecto Lázaro"
                        className="absolute inset-0 w-full h-full object-cover object-[50%_20%] lg:object-center select-none pointer-events-none"
                    />
                    {/* Soft edge vignette: keeps all heroes & Triad vivid while making corner overlays legible */}
                    <div
                        aria-hidden="true"
                        className="absolute inset-0 pointer-events-none"
                        style={{
                            background:
                                'linear-gradient(180deg, rgba(3,7,18,0.68) 0%, rgba(3,7,18,0.08) 28%, rgba(3,7,18,0.10) 68%, rgba(3,7,18,0.92) 100%)',
                        }}
                    />
                    <div
                        aria-hidden="true"
                        className="hidden lg:block absolute inset-y-0 right-0 w-24 pointer-events-none"
                        style={{
                            background: 'linear-gradient(90deg, rgba(3,7,18,0) 0%, rgba(3,7,18,0.92) 100%)',
                        }}
                    />

                    {/* Top-left tactical header over storm sky */}
                    <div className="relative z-10 flex items-center justify-between px-5 sm:px-8 pt-5">
                        <div className="inline-flex items-center gap-2 px-3 py-1 bg-slate-950/75 backdrop-blur-sm border border-cyan-500/35 rounded-sm">
                            <span aria-hidden="true" className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399] animate-pulse" />
                            <span className="font-mono text-[10px] tracking-[0.22em] text-cyan-200 uppercase">
                                EARTH-616 // ARGUS OMEGA
                            </span>
                        </div>
                        <span className="hidden sm:inline-block font-mono text-[10px] tracking-[0.22em] text-amber-300/90 bg-slate-950/75 border border-amber-500/35 px-2.5 py-1 uppercase">
                            TOP SECRET
                        </span>
                    </div>

                    {/* Bottom-left campaign branding over dark crater */}
                    <div className="relative z-10 px-5 sm:px-8 pb-5 sm:pb-7 pt-16">
                        <div className="inline-block px-2.5 py-0.5 mb-2 bg-red-700/90 text-white font-mono text-[10px] font-bold tracking-[0.28em] uppercase shadow-lg">
                            MARVEL ZOMBIES: A ZOMBICIDE GAME
                        </div>
                        <h1 className="text-3xl sm:text-5xl font-black tracking-[0.08em] text-white uppercase drop-shadow-[0_4px_18px_rgba(0,0,0,0.95)] leading-none">
                            CONTAGIO CERO
                        </h1>
                        <p className="mt-1.5 text-xs sm:text-sm font-mono font-bold tracking-[0.24em] text-cyan-300 uppercase drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]">
                            {language === 'es'
                                ? 'PROYECTO: LÁZARO — CAMPAÑA DE MUNDO ABIERTO'
                                : 'PROJECT: LAZARUS — OPEN-WORLD CAMPAIGN'}
                        </p>
                    </div>
                </section>

                {/* RIGHT COLUMN: ARGUS Biometric Access Terminal */}
                <section className="relative lg:col-span-5 flex flex-col items-center justify-center px-5 sm:px-10 py-8 lg:py-10 bg-[#030712]">
                    {/* Subtle tactical grid background */}
                    <div
                        aria-hidden="true"
                        className="absolute inset-0 opacity-[0.07] pointer-events-none"
                        style={{
                            backgroundImage:
                                'linear-gradient(to right, rgba(6,182,212,0.5) 1px, transparent 1px), linear-gradient(to bottom, rgba(6,182,212,0.5) 1px, transparent 1px)',
                            backgroundSize: '36px 36px',
                        }}
                    />

                    <div className="relative z-10 w-full max-w-md glass-panel bg-slate-950/85 backdrop-blur-md border border-cyan-500/25 shadow-[0_0_50px_rgba(0,0,0,0.85)] rounded-sm p-6 sm:p-8">
                        {/* Corner brackets */}
                        <div aria-hidden="true" className="absolute top-0 left-0 w-6 h-6 border-t-2 border-l-2 border-cyan-400" />
                        <div aria-hidden="true" className="absolute top-0 right-0 w-6 h-6 border-t-2 border-r-2 border-cyan-400" />
                        <div aria-hidden="true" className="absolute bottom-0 left-0 w-6 h-6 border-b-2 border-l-2 border-cyan-400" />
                        <div aria-hidden="true" className="absolute bottom-0 right-0 w-6 h-6 border-b-2 border-r-2 border-cyan-400" />

                        {/* Language Selector */}
                        <div className="flex items-center justify-between mb-6">
                            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.2em] text-slate-400 uppercase">
                                <svg aria-hidden="true" className="w-3 h-3 text-cyan-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                                </svg>
                                {statusBadgeText}
                            </span>
                            <div className="flex gap-1" role="group" aria-label={language === 'es' ? 'Idioma' : 'Language'}>
                                {(['es', 'en'] as const).map((langCode) => (
                                    <button
                                        key={langCode}
                                        type="button"
                                        aria-pressed={language === langCode}
                                        onClick={() => setLanguage(langCode)}
                                        className={`text-[10px] font-mono font-bold px-2.5 py-1 border transition-colors ${
                                            language === langCode
                                                ? 'bg-cyan-500 text-slate-950 border-cyan-400'
                                                : 'text-cyan-500/70 border-cyan-900/80 hover:text-cyan-300 hover:border-cyan-500/50'
                                        }`}
                                    >
                                        {langCode.toUpperCase()}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* S.H.I.E.L.D. Emblem & Terminal Title */}
                        <div className="flex flex-col items-center text-center mb-6">
                            <div className="relative w-24 h-24 mb-5 flex items-center justify-center">
                                <div className="absolute inset-0 border border-cyan-900/80 rounded-full" />
                                <div
                                    className="absolute inset-0 border-t-2 border-cyan-400 rounded-full animate-spin"
                                    style={{ animationDuration: '6s' }}
                                />
                                <div
                                    className="absolute inset-1.5 border-b-2 border-cyan-600/70 rounded-full animate-spin"
                                    style={{ animationDuration: '4s', animationDirection: 'reverse' }}
                                />
                                <div className="w-[74px] h-[74px] rounded-full overflow-hidden border border-cyan-500/60 shadow-[0_0_24px_rgba(6,182,212,0.3)] bg-slate-950 relative z-10 flex items-center justify-center p-2">
                                    <img
                                        src={GITHUB_SHIELD_LOGO_URL}
                                        className="w-full h-full object-contain drop-shadow-[0_0_10px_rgba(34,211,238,0.6)]"
                                        alt="S.H.I.E.L.D."
                                        referrerPolicy="no-referrer"
                                    />
                                </div>
                            </div>

                            <h2 className="text-2xl sm:text-3xl font-black tracking-[0.2em] text-white uppercase">
                                {t.login.title}
                            </h2>
                            <p className="mt-1 text-[10px] font-mono font-bold tracking-[0.32em] text-cyan-400/85 uppercase">
                                {t.login.subtitle}
                            </p>
                        </div>

                        {/* Biometric Telemetry Console */}
                        <div
                            role={error ? 'alert' : 'status'}
                            aria-live="polite"
                            className="w-full border border-cyan-900/50 bg-black/50 px-3.5 py-3 mb-5 min-h-[68px] flex items-center justify-center relative overflow-hidden rounded-sm"
                        >
                            {error && (
                                <div className="text-red-400 font-mono font-bold tracking-wider text-xs text-center">
                                    {error}
                                </div>
                            )}

                            {!scanning && !success && !error && (
                                <div className="flex flex-col items-center gap-1 text-center">
                                    <span
                                        className={`font-mono font-bold tracking-[0.2em] text-[10px] border px-2.5 py-0.5 uppercase ${
                                            accountReady
                                                ? 'text-red-300 border-red-800/80 bg-red-950/40'
                                                : 'text-amber-300 border-amber-700/80 bg-amber-950/30'
                                        }`}
                                    >
                                        {accountReady
                                            ? (language === 'es' ? 'ACCESO RESTRINGIDO' : 'RESTRICTED ACCESS')
                                            : (language === 'es' ? 'MODO LOCAL DISPONIBLE' : 'LOCAL ONLY')}
                                    </span>
                                    <p className="text-cyan-300/90 text-[10px] font-mono tracking-wider uppercase">
                                        {accountReady ? t.login.idPrompt : t.login.accessUnavailable}
                                    </p>
                                </div>
                            )}

                            {scanning && !success && !error && (
                                <div className="w-full space-y-1.5">
                                    <div className="flex justify-between text-[9px] font-mono text-cyan-300 font-bold tracking-wider">
                                        <span>{scanPhaseLabel}</span>
                                        <span className="animate-pulse">{scanProgress}%</span>
                                    </div>
                                    <div className="w-full h-1.5 bg-cyan-950 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-cyan-400 shadow-[0_0_12px_#06b6d4] transition-all duration-500 ease-out"
                                            style={{ width: `${scanProgress}%` }}
                                        />
                                    </div>
                                </div>
                            )}

                            {success && (
                                <div className="flex items-center gap-2 text-emerald-400 font-mono font-bold tracking-[0.2em] text-xs uppercase">
                                    <svg aria-hidden="true" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                                        <path d="m9 12 2 2 4-4" />
                                    </svg>
                                    <span>{t.login.granted}</span>
                                </div>
                            )}
                        </div>

                        {/* Action Buttons */}
                        <div className="w-full space-y-3">
                            <button
                                type="button"
                                onClick={handleScan}
                                disabled={scanning || success || !accountReady}
                                aria-busy={scanning && activeMode === 'account'}
                                className={`w-full py-3.5 px-4 border relative overflow-hidden group transition-all duration-200 rounded-sm ${
                                    !accountReady
                                        ? 'bg-slate-900/40 border-slate-700 text-slate-500 cursor-not-allowed'
                                        : success && activeMode === 'account'
                                            ? 'bg-emerald-500 border-emerald-400 text-slate-950'
                                            : 'bg-cyan-500/15 border-cyan-400/90 text-cyan-200 hover:bg-cyan-400 hover:text-slate-950 shadow-[0_0_24px_rgba(6,182,212,0.18)]'
                                }`}
                                style={{
                                    backgroundImage:
                                        'repeating-linear-gradient(135deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 2px, transparent 2px, transparent 6px)',
                                }}
                            >
                                <span className="relative z-10 flex flex-col items-center justify-center gap-0.5">
                                    <span className="font-black tracking-[0.18em] text-xs uppercase flex items-center gap-2">
                                        <svg aria-hidden="true" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" />
                                        </svg>
                                        {scanning && activeMode === 'account'
                                            ? t.login.scanning
                                            : success && activeMode === 'account'
                                                ? t.login.granted
                                                : t.login.scanBtn}
                                    </span>
                                    <span className="text-[9px] font-mono tracking-[0.2em] opacity-80 uppercase">
                                        {language === 'es' ? 'Cuenta Google · Guardado en la nube' : 'Google Account · Cloud Save'}
                                    </span>
                                </span>
                            </button>

                            <button
                                type="button"
                                onClick={handleLocalAccess}
                                disabled={scanning || success}
                                aria-busy={scanning && activeMode === 'local'}
                                className={`w-full py-3 px-4 border transition-all duration-200 rounded-sm ${
                                    success && activeMode === 'local'
                                        ? 'bg-emerald-500 border-emerald-400 text-slate-950'
                                        : 'border-slate-700/90 bg-slate-900/60 text-slate-300 hover:border-cyan-400/70 hover:text-white hover:bg-slate-900'
                                }`}
                            >
                                <span className="flex flex-col items-center justify-center gap-0.5">
                                    <span className="font-bold tracking-[0.2em] text-[11px] uppercase flex items-center gap-2">
                                        <svg aria-hidden="true" className="w-3.5 h-3.5 text-cyan-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <rect x="2" y="4" width="20" height="16" rx="2" />
                                            <path d="M6 12h12" />
                                            <path d="M6 16h.01" />
                                            <path d="M10 16h.01" />
                                        </svg>
                                        {scanning && activeMode === 'local' ? t.login.scanning : t.login.localBtn}
                                    </span>
                                    <span className="text-[9px] font-mono tracking-[0.18em] text-slate-400 uppercase">
                                        {language === 'es' ? 'Sin cuenta · Guardado en este navegador' : 'No Account · Saved in This Browser'}
                                    </span>
                                </span>
                            </button>
                        </div>

                        {/* Help Footer */}
                        <div className="mt-6 border-t border-cyan-900/35 pt-4 space-y-1.5 text-center">
                            <p className="text-[10px] text-cyan-400/90 font-mono leading-relaxed uppercase tracking-[0.12em]">
                                {t.login.scanHelp}
                            </p>
                            <p className="text-[9px] text-slate-400 font-mono leading-relaxed uppercase tracking-[0.12em]">
                                {t.login.localHelp}
                            </p>
                        </div>

                        <div className="mt-4 flex items-center justify-between text-[8px] text-cyan-800 font-mono tracking-widest">
                            <span>ARGUS_OS::v2.6</span>
                            <span>SECURE_LINK::AES-256</span>
                        </div>
                    </div>
                </section>
            </div>
        </div>
    );
};
