
import {
    Sun,
    Moon,
    Monitor,
} from "lucide-react";

import {
    useThemeStore,
} from "../../stores/theme.store";

import type {
    Theme,
} from "../../stores/theme.store";

import { cn } from "../../utils/cn";

const options = [
    {
        value: "light",
        label: "Light",
        icon: Sun,
    },
    {
        value: "dark",
        label: "Dark",
        icon: Moon,
    },
    {
        value: "system",
        label: "System",
        icon: Monitor,
    },
] as const;

export default function ThemeSwitcher() {
    const theme = useThemeStore(
        (state) => state.theme
    );

    const setTheme = useThemeStore(
        (state) => state.setTheme
    );

    return (
        <div
            className="ql-theme-switcher"
            role="group"
            aria-label="Application theme"
        >
            {options.map((option) => {
                const Icon = option.icon;

                return (
                    <button
                        key={option.value}
                        type="button"
                        title={option.label}
                        aria-label={option.label}
                        aria-pressed={
                            theme === option.value
                        }
                        className={cn(
                            "ql-theme-option",
                            theme === option.value &&
                                "active"
                        )}
                        onClick={() =>
                            setTheme(
                                option.value as Theme
                            )
                        }
                    >
                        <Icon size={16} />
                    </button>
                );
            })}
        </div>
    );
}
