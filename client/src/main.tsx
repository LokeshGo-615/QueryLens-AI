
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import {
    QueryClientProvider,
} from "@tanstack/react-query";

import {
    BrowserRouter,
} from "react-router-dom";

import { Toaster } from "sonner";

import "@fontsource-variable/geist";
import "@fontsource-variable/geist-mono";

import "./styles/tokens.css";
import "./index.css";
import "./styles/base.css";
import "./styles/components.css";
import "./styles/landing.css";
import "./styles/auth.css";
import "./styles/workspace.css";
import "./styles/playground.css";
import "./styles/analytics.css";
import "./styles/polish.css";

import App from "./App";

import {
    queryClient,
} from "./config/queryClient";

import ThemeProvider from
    "./components/theme/ThemeProvider";

import {
    useThemeStore,
} from "./stores/theme.store";

function AppToaster() {
    const theme = useThemeStore(
        (state) => state.resolvedTheme
    );

    return (
        <Toaster
            theme={theme}
            position="bottom-right"
            richColors
            closeButton
        />
    );
}

createRoot(
    document.getElementById("root")!
).render(
    <StrictMode>
        <QueryClientProvider client={queryClient}>
            <BrowserRouter>
                <ThemeProvider>
                    <App />
                    <AppToaster />
                </ThemeProvider>
            </BrowserRouter>
        </QueryClientProvider>
    </StrictMode>
);
