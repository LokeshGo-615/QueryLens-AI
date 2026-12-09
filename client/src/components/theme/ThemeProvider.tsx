
import { useEffect } from "react";
import type { ReactNode } from "react";

import {
    useThemeStore,
} from "../../stores/theme.store";

export default function ThemeProvider({
    children,
}: {
    children: ReactNode;
}) {
    const theme = useThemeStore(
        (state) => state.theme
    );

    const setResolvedTheme = useThemeStore(
        (state) => state.setResolvedTheme
    );

    useEffect(() => {
        const mediaQuery = window.matchMedia(
            "(prefers-color-scheme: dark)"
        );

        const applyTheme = () => {
            const resolved =
                theme === "system"
                    ? mediaQuery.matches
                        ? "dark"
                        : "light"
                    : theme;

            document.documentElement.dataset.theme =
                resolved;

            document.documentElement.style.colorScheme =
                resolved;

            setResolvedTheme(resolved);
        };

        applyTheme();

        mediaQuery.addEventListener(
            "change",
            applyTheme
        );

        return () => {
            mediaQuery.removeEventListener(
                "change",
                applyTheme
            );
        };
    }, [theme, setResolvedTheme]);

    return <>{children}</>;
}
