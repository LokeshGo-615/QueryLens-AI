(function () {
    try {
        const stored = localStorage.getItem(
            "querylens-theme"
        );

        const preference = stored
            ? JSON.parse(stored)?.state?.theme
            : "system";

        const systemDark = window.matchMedia(
            "(prefers-color-scheme: dark)"
        ).matches;

        const theme =
            preference === "dark"
                ? "dark"
                : preference === "light"
                    ? "light"
                    : systemDark
                        ? "dark"
                        : "light";

        document.documentElement.dataset.theme =
            theme;

        document.documentElement.style.colorScheme =
            theme;
    } catch {
        // ThemeProvider will apply the theme.
    }
})();