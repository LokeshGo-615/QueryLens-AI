import { useEffect } from "react";
import type { ReactNode } from "react";

import { LoaderCircle } from "lucide-react";

import { refreshAccessToken } from "../../api/axios";
import { useAuthStore } from "../../stores/auth.store";

let bootstrapPromise: Promise<void> | null = null;

export default function AuthBootstrap({
    children,
}: {
    children: ReactNode;
}) {
    const initialized = useAuthStore(
        (state) => state.initialized
    );

    useEffect(() => {
        if (useAuthStore.getState().initialized) return;

        if (!bootstrapPromise) {
            bootstrapPromise = refreshAccessToken()
                .then(() => undefined)
                .catch(() => undefined)
                .finally(() => {
                    useAuthStore
                        .getState()
                        .setInitialized(true);

                    bootstrapPromise = null;
                });
        }
    }, []);

    if (!initialized) {
        return (
            <div className="ql-auth-loading">
                <LoaderCircle
                    className="ql-auth-spinner"
                    size={32}
                />

                <p>Restoring your workspace...</p>
            </div>
        );
    }

    return <>{children}</>;
}