'use client';

import type { ThemeProviderProps } from 'next-themes';
import { ThemeProvider as NextThemesProvider } from 'next-themes';

// next-themes injects an inline <script> to detect system theme before hydration.
// React 19 warns about <script> tags inside components — suppress it with
// suppressHydrationWarning on the script element next-themes renders.
export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
    return (
        <NextThemesProvider
            {...props}
            scriptProps={{
                suppressHydrationWarning: true,
                // Prevent React 19 from warning about the inline script
                // that next-themes injects for theme detection before hydration
                nonce: "",
            }}
        >
            {children}
        </NextThemesProvider>
    );
}
