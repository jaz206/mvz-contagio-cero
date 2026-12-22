import { useEffect, useState } from 'react';

export interface ViewportMode {
    /** True on phones (< 768px) where the dedicated mobile bottom-nav & wizard UI activates. */
    isMobile: boolean;
    /** True on compact tablets (768px–1023px). */
    isTablet: boolean;
    /** True on desktop screens (>= 1024px) where the full multi-column layout stays 100% untouched. */
    isDesktop: boolean;
    /** True when the primary pointer is touch/coarse (disables hover-only tooltips and 3D mouse tilt). */
    isTouch: boolean;
}

const readViewportMode = (): ViewportMode => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
        return { isMobile: false, isTablet: false, isDesktop: true, isTouch: false };
    }
    const isMobile = window.matchMedia('(max-width: 767px)').matches;
    const isTablet = window.matchMedia('(min-width: 768px) and (max-width: 1023px)').matches;
    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    return {
        isMobile,
        isTablet,
        isDesktop: !isMobile && !isTablet,
        isTouch
    };
};

/**
 * Reactive viewport and pointer detector powering the adaptive Desktop vs Mobile UX
 * without duplicating routes, state, or Firebase persistence.
 */
export const useViewportMode = (): ViewportMode => {
    const [mode, setMode] = useState<ViewportMode>(readViewportMode);

    useEffect(() => {
        if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;

        const mqlMobile = window.matchMedia('(max-width: 767px)');
        const mqlTablet = window.matchMedia('(min-width: 768px) and (max-width: 1023px)');
        const mqlTouch = window.matchMedia('(pointer: coarse)');

        const update = () => setMode(readViewportMode());
        update();

        mqlMobile.addEventListener('change', update);
        mqlTablet.addEventListener('change', update);
        mqlTouch.addEventListener('change', update);
        window.addEventListener('resize', update);

        return () => {
            mqlMobile.removeEventListener('change', update);
            mqlTablet.removeEventListener('change', update);
            mqlTouch.removeEventListener('change', update);
            window.removeEventListener('resize', update);
        };
    }, []);

    return mode;
};
