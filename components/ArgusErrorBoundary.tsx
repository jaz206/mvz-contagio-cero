import React from 'react';

interface ArgusErrorBoundaryProps {
    children: React.ReactNode;
}

interface ArgusErrorBoundaryState {
    hasError: boolean;
    errorMessage: string;
}

/**
 * Global production React Error Boundary that prevents blank screens by rendering
 * a themed S.H.I.E.L.D. / ARGUS recovery terminal while preserving saved progress.
 */
export class ArgusErrorBoundary extends React.Component<ArgusErrorBoundaryProps, ArgusErrorBoundaryState> {
    constructor(props: ArgusErrorBoundaryProps) {
        super(props);
        this.state = { hasError: false, errorMessage: '' };
    }

    static getDerivedStateFromError(error: Error): ArgusErrorBoundaryState {
        return {
            hasError: true,
            errorMessage: error?.message || 'Error inesperado de renderizado.'
        };
    }

    componentDidCatch(error: Error, info: React.ErrorInfo): void {
        console.error('[ARGUS ErrorBoundary]', error, info.componentStack);
    }

    handleReload = () => {
        window.location.reload();
    };

    handleGoMap = () => {
        this.setState({ hasError: false, errorMessage: '' });
        window.location.href = '/map';
    };

    render() {
        if (!this.state.hasError) {
            return this.props.children;
        }

        return (
            <div className="min-h-[100dvh] bg-[#020617] text-slate-100 flex items-center justify-center p-6 font-mono">
                <div className="w-full max-w-lg border-2 border-red-500/70 bg-slate-950/95 p-6 md:p-8 rounded-sm shadow-[0_0_60px_rgba(239,68,68,0.25)] space-y-5">
                    <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.25em] text-red-400">
                        <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
                        ARGUS // PROTOCOLO DE RECUPERACIÓN
                    </div>

                    <h1 className="text-xl md:text-2xl font-black uppercase tracking-wider text-white">
                        FALLO TEMPORAL EN TERMINAL
                    </h1>

                    <p className="font-sans text-sm text-slate-300 leading-relaxed">
                        Se produjo una interrupción en la interfaz. Tu progreso de campaña y tu Escuadrón AESIR siguen guardados a salvo.
                    </p>

                    {this.state.errorMessage && (
                        <div className="p-3 bg-red-950/35 border border-red-900/70 text-[11px] text-red-200 break-words rounded-sm">
                            {this.state.errorMessage}
                        </div>
                    )}

                    <div className="flex flex-wrap gap-3 pt-2">
                        <button
                            type="button"
                            onClick={this.handleGoMap}
                            className="flex-1 min-w-[160px] px-4 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-black uppercase tracking-widest rounded-sm transition-colors"
                        >
                            VOLVER AL MAPA
                        </button>
                        <button
                            type="button"
                            onClick={this.handleReload}
                            className="flex-1 min-w-[160px] px-4 py-2.5 border border-slate-600 hover:border-cyan-400 bg-slate-900 text-slate-200 hover:text-white text-xs font-black uppercase tracking-widest rounded-sm transition-colors"
                        >
                            RECARGAR TERMINAL
                        </button>
                    </div>
                </div>
            </div>
        );
    }
}
