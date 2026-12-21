import React, { useEffect, useRef, useState } from 'react';

interface DraggablePdfWindowProps {
    url: string;
    title: string;
    onClose: () => void;
}

const getGitHubDirectFileUrl = (originalUrl: string) => {
    try {
        const parsedUrl = new URL(originalUrl);

        if (parsedUrl.hostname === 'raw.githubusercontent.com') {
            const pathParts = parsedUrl.pathname.split('/').filter(Boolean);
            if (pathParts.length < 4) {
                return originalUrl;
            }

            const [owner, repo, branch, ...fileParts] = pathParts;
            if (fileParts.length === 0) {
                return originalUrl;
            }

            return `https://cdn.jsdelivr.net/gh/${owner}/${repo}@${branch}/${fileParts.join('/')}`;
        }

        if (parsedUrl.hostname !== 'github.com') {
            return originalUrl;
        }

        const pathParts = parsedUrl.pathname.split('/').filter(Boolean);
        if (pathParts.length < 5) {
            return originalUrl;
        }

        const [owner, repo, mode, branch, ...fileParts] = pathParts;
        if ((mode !== 'blob' && mode !== 'raw') || fileParts.length === 0) {
            return originalUrl;
        }

        return `https://cdn.jsdelivr.net/gh/${owner}/${repo}@${branch}/${fileParts.join('/')}`;
    } catch {
        return originalUrl;
    }
};

/** Validates that a PDF/document URL uses a safe http(s) or relative path protocol (prevents javascript: XSS). */
const sanitizeDocumentUrl = (rawUrl: string): string | null => {
    const trimmed = (rawUrl || '').trim();
    if (!trimmed) return null;
    if (trimmed.startsWith('/')) return trimmed;
    try {
        const parsed = new URL(trimmed);
        if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
            return parsed.toString();
        }
        return null;
    } catch {
        return null;
    }
};

const getEmbedUrl = (originalUrl: string) => {
    const safeUrl = sanitizeDocumentUrl(originalUrl);
    if (!safeUrl) return null;

    if (safeUrl.includes('drive.google.com')) {
        return safeUrl.replace(/\/view.*/, '/preview').replace(/\/edit.*/, '/preview');
    }

    if (safeUrl.includes('dropbox.com')) {
        return safeUrl.replace('?dl=0', '').replace('?dl=1', '') + '?raw=1';
    }

    if (safeUrl.includes('github.com') || safeUrl.includes('raw.githubusercontent.com')) {
        return getGitHubDirectFileUrl(safeUrl);
    }

    return safeUrl;
};

export const DraggablePdfWindow: React.FC<DraggablePdfWindowProps> = ({ url, title, onClose }) => {
    const [position, setPosition] = useState({ x: 50, y: 50 });
    const [size, setSize] = useState({ w: 600, h: 500 });
    const [isMaximized, setIsMaximized] = useState(false);
    const [isMinimized, setIsMinimized] = useState(false);
    const [isDragging, setIsDragging] = useState(false);
    const [isResizing, setIsResizing] = useState(false);
    const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

    const prevBounds = useRef({ x: 50, y: 50, w: 600, h: 500 });

    const embedUrl = getEmbedUrl(url);
    const isGoogleDrive = Boolean(embedUrl && embedUrl.includes('drive.google.com'));

    const handleMouseDown = (e: React.MouseEvent) => {
        if (isMaximized) return;

        setIsDragging(true);
        setDragOffset({
            x: e.clientX - position.x,
            y: e.clientY - position.y,
        });
    };

    const handleResizeDown = (e: React.MouseEvent) => {
        e.stopPropagation();
        setIsResizing(true);
    };

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            if (isDragging) {
                setPosition({
                    x: e.clientX - dragOffset.x,
                    y: e.clientY - dragOffset.y,
                });
            }

            if (isResizing) {
                setSize({
                    w: Math.max(300, e.clientX - position.x),
                    h: Math.max(200, e.clientY - position.y),
                });
            }
        };

        const handleMouseUp = () => {
            setIsDragging(false);
            setIsResizing(false);
        };

        if (isDragging || isResizing) {
            window.addEventListener('mousemove', handleMouseMove);
            window.addEventListener('mouseup', handleMouseUp);
            document.body.style.userSelect = 'none';
        } else {
            document.body.style.userSelect = '';
        }

        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
            document.body.style.userSelect = '';
        };
    }, [dragOffset, isDragging, isResizing, position]);

    const toggleMaximize = () => {
        if (isMaximized) {
            setPosition({ x: prevBounds.current.x, y: prevBounds.current.y });
            setSize({ w: prevBounds.current.w, h: prevBounds.current.h });
        } else {
            prevBounds.current = { ...position, ...size };
            setPosition({ x: 0, y: 0 });
        }

        setIsMaximized(!isMaximized);
        setIsMinimized(false);
    };

    const toggleMinimize = () => {
        setIsMinimized(!isMinimized);
        if (isMaximized) setIsMaximized(false);
    };

    const windowStyle: React.CSSProperties = {
        left: position.x,
        top: position.y,
        width: isMaximized ? '100vw' : size.w,
        height: isMinimized ? 'auto' : isMaximized ? '100vh' : size.h,
        position: 'fixed',
        zIndex: 1000,
    };

    return (
        <div
            style={windowStyle}
            className={`flex flex-col bg-slate-900 border-2 border-cyan-500 shadow-[0_0_30px_rgba(0,0,0,0.8)] rounded-sm overflow-hidden transition-all duration-75 ${isMaximized ? 'rounded-none border-0' : ''}`}
        >
            <div
                onMouseDown={handleMouseDown}
                className={`flex justify-between items-center p-2 bg-slate-800 border-b border-cyan-700 select-none ${isMaximized ? '' : 'cursor-move'}`}
            >
                <div className="flex items-center gap-2 text-cyan-400 font-bold text-xs tracking-widest overflow-hidden">
                    <span>[PDF]</span>
                    <span className="truncate max-w-[200px]">{title}</span>
                </div>
                <div className="flex gap-1 items-center">
                    {embedUrl && (
                        <a
                            href={embedUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-6 h-6 flex items-center justify-center bg-slate-700 hover:bg-cyan-800 text-cyan-300 text-xs border border-slate-600 mr-2"
                            title="Abrir en pestaña nueva"
                            onMouseDown={(e) => e.stopPropagation()}
                        >
                            ↗
                        </a>
                    )}

                    <button onClick={toggleMinimize} className="w-6 h-6 flex items-center justify-center bg-slate-700 hover:bg-cyan-800 text-white text-xs border border-slate-600">
                        _
                    </button>
                    <button onClick={toggleMaximize} className="w-6 h-6 flex items-center justify-center bg-slate-700 hover:bg-cyan-800 text-white text-xs border border-slate-600">
                        {isMaximized ? '❐' : '□'}
                    </button>
                    <button onClick={onClose} className="w-6 h-6 flex items-center justify-center bg-red-900 hover:bg-red-700 text-white text-xs border border-red-700">
                        ✕
                    </button>
                </div>
            </div>

            {!isMinimized && (
                <div className="flex-1 relative bg-gray-800 flex flex-col">
                    {(isDragging || isResizing) && <div className="absolute inset-0 z-50 bg-transparent"></div>}

                    {!embedUrl ? (
                        <div className="flex-1 flex items-center justify-center p-6 text-center font-mono text-xs text-red-300 bg-slate-950">
                            URL DE DOCUMENTO NO VÁLIDA O BLOQUEADA POR SEGURIDAD (SOLO HTTPS/HTTP).
                        </div>
                    ) : isGoogleDrive ? (
                        <iframe
                            src={embedUrl}
                            className="w-full h-full border-0 bg-white"
                            title="PDF Viewer"
                            allow="autoplay"
                            sandbox="allow-scripts allow-same-origin allow-popups"
                        />
                    ) : (
                        <iframe
                            src={embedUrl}
                            className="w-full h-full border-0 bg-white"
                            title="PDF Viewer"
                            sandbox="allow-scripts allow-same-origin allow-popups"
                        />
                    )}

                    {!isMaximized && (
                        <div
                            onMouseDown={handleResizeDown}
                            className="absolute bottom-0 right-0 w-4 h-4 cursor-nwse-resize z-50 bg-cyan-500/50 hover:bg-cyan-400 clip-triangle"
                            style={{ clipPath: 'polygon(100% 0, 0 100%, 100% 100%)' }}
                        ></div>
                    )}
                </div>
            )}
        </div>
    );
};
