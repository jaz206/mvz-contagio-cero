import React, { useState } from 'react';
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

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLocalAccess, language, setLanguage, authError, onClearAuthError }) => {
    const [scanning, setScanning] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [activeMode, setActiveMode] = useState<'account' | 'local' | null>(null);
    const [accessMode, setAccessMode] = useState<LoginAccessMode>('DEVELOPMENT');

    const t = translations[language];
    const accountReady = firebaseReady;

    React.useEffect(() => {
        if (authError) {
            setError(authError);
            if (onClearAuthError) {
                onClearAuthError();
            }
        }
    }, [authError, onClearAuthError]);

    React.useEffect(() => {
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

        setActiveMode('account');
        setScanning(true);
        setError(null);
        if (onClearAuthError) {
            onClearAuthError();
        }

        try {
            const signedUser = await signInWithGoogle();
            if (signedUser) {
                setScanning(false);
                setSuccess(true);
            }
        } catch (err: any) {
            console.error(err);
            setScanning(false);
            setError(err?.message || t.login.error);
        }
    };

    const handleLocalAccess = () => {
        setActiveMode('local');
        setScanning(true);
        setError(null);
        if (onClearAuthError) {
            onClearAuthError();
        }

        setTimeout(() => {
            setSuccess(true);
            setTimeout(() => {
                onLocalAccess();
            }, 400);
        }, 800);
    };

    return (
        <div className="absolute inset-0 z-50 bg-slate-950 flex flex-col items-center justify-center font-sans text-cyan-400 overflow-hidden">
            {/* Official Contagio Cero Key Art Atmospheric Backdrop */}
            <img
                src="/images/cover-contagio-cero.jpg"
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-cover object-center opacity-35 scale-[1.02] pointer-events-none select-none"
            />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(2,6,23,0.52)_0%,rgba(2,6,23,0.88)_70%,rgba(2,6,23,0.98)_100%)] pointer-events-none" />
            <div
                className="absolute inset-0 opacity-10 pointer-events-none"
                style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%2306b6d4' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
                }}
            />
            <div className="absolute inset-0 bg-gradient-to-b from-slate-950/50 via-transparent to-slate-950 pointer-events-none" />

            <div className="relative z-10 flex flex-col items-center w-full max-w-md p-10 glass-panel bg-slate-950/80 backdrop-blur-md shadow-[0_0_60px_rgba(0,0,0,0.85)] rounded-sm">
                <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-cyan-500" />
                <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-cyan-500" />
                <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-cyan-500" />
                <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-cyan-500" />

                <div className="absolute top-4 right-4 flex gap-1">
                    {['es', 'en'].map((langCode) => (
                        <button
                            key={langCode}
                            onClick={() => setLanguage(langCode as Language)}
                            className={`text-[9px] font-bold px-2 py-1 border transition-all ${language === langCode ? 'bg-cyan-500 text-black border-cyan-400' : 'text-cyan-700 border-cyan-900 hover:text-cyan-400'}`}
                        >
                            {langCode.toUpperCase()}
                        </button>
                    ))}
                </div>

                <div className="relative w-32 h-32 mb-8 flex items-center justify-center">
                    <div className="absolute inset-0 border-2 border-cyan-900/70 rounded-full" />
                    <div className="absolute inset-0 border-t-2 border-cyan-400 rounded-full animate-spin" style={{ animationDuration: '5s' }} />
                    <div className="absolute inset-2 border-b-2 border-cyan-600/80 rounded-full animate-spin" style={{ animationDuration: '3.5s', animationDirection: 'reverse' }} />
                    <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-cyan-500/60 shadow-[0_0_30px_rgba(6,182,212,0.35)] bg-slate-950 relative z-10 flex items-center justify-center p-2">
                        <img
                            src={GITHUB_SHIELD_LOGO_URL}
                            className="w-full h-full object-contain drop-shadow-[0_0_12px_rgba(34,211,238,0.6)]"
                            alt="S.H.I.E.L.D."
                            referrerPolicy="no-referrer"
                        />
                    </div>
                </div>

                <h1 className="text-4xl font-black tracking-[0.2em] mb-1 text-white text-shadow-neon text-center">{t.login.title}</h1>
                <h2 className="text-[10px] font-bold tracking-[0.4em] text-cyan-600 mb-10 text-center uppercase">{t.login.subtitle}</h2>

                <div className="w-full border-x border-cyan-900/30 bg-black/40 p-2 mb-6 h-16 flex items-center justify-center relative overflow-hidden">
                    <div className="absolute inset-0 bg-scan opacity-10 pointer-events-none" />
                    <div className="absolute inset-0 bg-gradient-to-b from-cyan-500/5 to-transparent h-1/2 animate-scanline-noise" />

                    {error && <div className="text-red-500 font-bold tracking-widest text-xs animate-pulse">{error}</div>}

                    {!scanning && !success && !error && (
                        <div className="flex flex-col items-center">
                            <p className={`font-mono font-bold tracking-widest text-[10px] mb-1 border px-2.5 py-0.5 ${accountReady ? 'text-red-400 border-red-800 bg-red-950/40' : 'text-amber-300 border-amber-700/80 bg-amber-950/30'}`}>
                                {accountReady
                                    ? (language === 'es' ? 'ACCESO RESTRINGIDO' : 'LOCKED')
                                    : (language === 'es' ? 'MODO LOCAL DISPONIBLE' : 'LOCAL ONLY')}
                            </p>
                            <p className="text-cyan-400/90 text-[10px] font-mono">{accountReady ? t.login.idPrompt : t.login.accessUnavailable}</p>
                            {accountReady && (
                                <p className="text-[9px] text-slate-400 uppercase tracking-[0.2em] mt-1 font-mono">
                                    {accessMode === 'PUBLIC'
                                        ? (language === 'es' ? 'Acceso público activo' : 'Public mode')
                                        : (language === 'es' ? 'Modo desarrollo' : 'Development mode')}
                                </p>
                            )}
                        </div>
                    )}

                    {scanning && !success && !error && (
                        <div className="w-full px-4 text-center">
                            <div className="flex justify-between text-[7px] text-cyan-700 mb-1 font-mono uppercase">
                                <span>Enc: AES-256</span>
                                <span>Signal: 89%</span>
                                <span>Port: 443</span>
                            </div>
                            <div className="flex justify-between text-[9px] text-cyan-400 mb-1 font-bold">
                                <span>{activeMode === 'local' ? 'LOCAL_SESSION...' : (Math.random() > 0.5 ? 'SCANNING_RETINA...' : 'SYNCING_DNA...')}</span>
                                <span className="animate-pulse">PROCESSING</span>
                            </div>
                            <div className="w-full h-1 bg-cyan-900/50 relative overflow-hidden">
                                <div className="h-full bg-cyan-400 shadow-[0_0_15px_#06b6d4] animate-[expandWidth_2s_ease-out_forwards]" style={{ width: '0%' }} />
                                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent w-20 animate-move-light" />
                            </div>
                            <style>{`
                                @keyframes expandWidth { to { width: 100%; } }
                                @keyframes move-light {
                                    0% { transform: translateX(-100%); }
                                    100% { transform: translateX(200%); }
                                }
                            `}</style>
                        </div>
                    )}

                    {success && (
                        <div className="text-emerald-400 font-bold tracking-[0.2em] text-sm animate-pulse text-shadow-neon">
                            {t.login.granted}
                        </div>
                    )}
                </div>

                <div className="w-full space-y-3">
                    <button
                        onClick={handleScan}
                        disabled={scanning || success || !accountReady}
                        className={`w-full py-4 border relative overflow-hidden group transition-all duration-200 ${!accountReady ? 'bg-slate-900/40 border-slate-700 text-slate-500 cursor-not-allowed' : success ? 'bg-emerald-500 border-emerald-400 text-black' : 'bg-cyan-950/30 border-cyan-500 text-cyan-300 hover:bg-cyan-500 hover:text-black'}`}
                    >
                        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10" />
                        <span className="relative z-10 font-black tracking-widest text-xs uppercase flex items-center justify-center gap-2">
                            {scanning && activeMode === 'account' ? '...' : (success ? 'SYSTEM UNLOCKED' : t.login.scanBtn)}
                        </span>
                    </button>

                    <button
                        onClick={handleLocalAccess}
                        disabled={scanning || success}
                        className="w-full py-3 border border-slate-700 bg-slate-900/50 text-slate-400 text-[10px] font-bold tracking-widest hover:border-white hover:text-white transition-all uppercase"
                    >
                        {scanning && activeMode === 'local' ? '...' : t.login.localBtn}
                    </button>
                </div>

                <div className="mt-8 w-full border-t border-cyan-900/30 pt-4 space-y-2">
                    <div className="text-[10px] text-cyan-500 text-center uppercase tracking-[0.2em]">
                        {t.login.scanHelp}
                    </div>
                    <div className="text-[9px] text-slate-500 text-center uppercase tracking-[0.2em]">
                        {t.login.localHelp}
                    </div>
                </div>

                <div className="absolute bottom-2 right-4 text-[8px] text-cyan-900 font-mono">SECURE_LINK::AES-256</div>
            </div>
        </div>
    );
};
