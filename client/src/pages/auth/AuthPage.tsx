
import { useState } from "react";
import type { FormEvent } from "react";

import {
    Link,
    Navigate,
    useNavigate,
} from "react-router-dom";

import { useMutation, useQueryClient } from
    "@tanstack/react-query";

import {
    Database,
    Eye,
    EyeOff,
    LoaderCircle,
} from "lucide-react";

import { toast } from "sonner";

import { authApi } from "../../api/auth.api";
import { useAuthStore } from "../../stores/auth.store";

import {
    getOptimizationError,
} from "../../hooks/useOptimization";

interface Props {
    mode: "login" | "register";
}

export default function AuthPage({ mode }: Props) {
    const registerMode = mode === "register";

    const navigate = useNavigate();
    const queryClient = useQueryClient();

    const user = useAuthStore((state) => state.user);

    const setAuth = useAuthStore(
        (state) => state.setAuth
    );

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [visible, setVisible] = useState(false);

    const mutation = useMutation({
        mutationFn: () => registerMode
            ? authApi.register({ name, email, password })
            : authApi.login({ email, password }),

        retry: false,

        onSuccess: async (data) => {
            await queryClient.cancelQueries();

            queryClient.clear();

            setAuth(data);

            toast.success(
                registerMode
                    ? "Account created"
                    : "Welcome back"
            );

            navigate("/playground", { replace: true });
        },

        onError: (error) => {
            toast.error(getOptimizationError(error));
        },
    });

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();

        if (!mutation.isPending) {
            mutation.mutate();
        }
    };

    if (user) {
        return <Navigate to="/playground" replace />;
    }

    return (
        <main className="ql-auth-page">

            <form
                className="ql-auth-card"
                onSubmit={handleSubmit}
            >
                <Database
                    size={36}
                    color="#818cf8"
                />

                <h1>
                    {registerMode
                        ? "Create your account"
                        : "Welcome back"}
                </h1>

                <p>QueryLens AI workspace</p>

                {registerMode && (
                    <label>
                        Full name

                        <input
                            required
                            autoComplete="name"
                            minLength={2}
                            maxLength={100}
                            value={name}
                            onChange={(e) =>
                                setName(e.target.value)
                            }
                        />
                    </label>
                )}

                <label>
                    Email address

                    <input
                        type="email"
                        autoComplete="email"
                        required
                        maxLength={254}
                        value={email}
                        onChange={(e) =>
                            setEmail(e.target.value)
                        }
                    />
                </label>

                <label>
                    Password

                    <div className="ql-password-field">
                        <input
                            type={visible ? "text" : "password"}
                            autoComplete={
                                registerMode
                                    ? "new-password"
                                    : "current-password"
                            }
                            required
                            minLength={registerMode ? 12 : 1}
                            maxLength={128}
                            value={password}
                            onChange={(e) =>
                                setPassword(e.target.value)
                            }
                        />

                        <button
                            type="button"
                            aria-label={
                                visible
                                    ? "Hide password"
                                    : "Show password"
                            }
                            onClick={() =>
                                setVisible(!visible)
                            }
                        >
                            {visible
                                ? <EyeOff size={17} />
                                : <Eye size={17} />}
                        </button>
                    </div>
                </label>

                {registerMode && (
                    <small>
                        Use at least 12 characters.
                    </small>
                )}

                {mutation.isError && (
                    <p className="ql-auth-error">
                        {getOptimizationError(
                            mutation.error
                        )}
                    </p>
                )}

                <button
                    className="ql-auth-primary"
                    disabled={mutation.isPending}
                    type="submit"
                >
                    {mutation.isPending && (
                        <LoaderCircle
                            size={17}
                            className="ql-auth-spinner"
                        />
                    )}

                    {registerMode
                        ? "Create account"
                        : "Sign in"}
                </button>

                <p className="ql-auth-switch">
                    {registerMode
                        ? "Already have an account?"
                        : "New to QueryLens?"}

                    {" "}

                    <Link to={
                        registerMode
                            ? "/login"
                            : "/register"
                    }>
                        {registerMode
                            ? "Sign in"
                            : "Create account"}
                    </Link>
                </p>

            </form>
        </main>
    );
}
