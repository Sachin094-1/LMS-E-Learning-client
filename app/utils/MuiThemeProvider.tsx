'use client';

import createCache from '@emotion/cache';
import { CacheProvider } from '@emotion/react';
import { useServerInsertedHTML } from 'next/navigation';
import { ReactNode, useState } from 'react';

/**
 * MUI + Next.js App Router emotion cache provider.
 *
 * Without this, MUI injects styles via <script> tags on the client which
 * triggers a React warning: "Encountered a script tag while rendering".
 *
 * This provider uses useServerInsertedHTML to flush emotion styles into the
 * SSR stream, so MUI never needs to inject them client-side via scripts.
 *
 * Reference: https://mui.com/material-ui/integrations/nextjs/
 */
export default function MuiThemeProvider({ children }: { children: ReactNode }) {
    const [cache] = useState(() => {
        const c = createCache({ key: 'mui-style' });
        c.compat = true;
        return c;
    });

    useServerInsertedHTML(() => {
        const styles = Object.values(cache.inserted);
        if (!styles.length) return null;
        return (
            <style
                key="mui-style"
                data-emotion={`${cache.key} ${Object.keys(cache.inserted).join(' ')}`}
                // eslint-disable-next-line react/no-danger
                dangerouslySetInnerHTML={{ __html: styles.join('') }}
            />
        );
    });

    return <CacheProvider value={cache}>{children}</CacheProvider>;
}
