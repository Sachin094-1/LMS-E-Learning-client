import { useEffect, useState } from 'react';

/**
 * Returns true only after the component has mounted on the client.
 * Use this to guard any code that reads browser-only state (localStorage,
 * next-themes, matchMedia, etc.) so SSR and client renders stay in sync.
 */
export function useMounted(): boolean {
    const [mounted, setMounted] = useState(false);
    useEffect(() => setMounted(true), []);
    return mounted;
}
