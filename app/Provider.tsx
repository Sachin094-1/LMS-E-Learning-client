'use client'
import { SessionProvider } from "next-auth/react";
import { ReactNode } from "react";
import { Provider } from "react-redux";
import { store } from "../redux/store";
import MuiThemeProvider from "./utils/MuiThemeProvider";

interface ProviderProps {
    children: ReactNode;
}

export function Providers({ children }: ProviderProps) {
    return (
        <Provider store={store}>
            <SessionProvider>
                <MuiThemeProvider>
                    {children}
                </MuiThemeProvider>
            </SessionProvider>
        </Provider>
    );
}