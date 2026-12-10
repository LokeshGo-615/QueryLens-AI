import {
    Routes,
    Route,
    Navigate,
} from "react-router-dom";

import AuthBootstrap from
    "./components/auth/AuthBootstrap";

    import LandingPage from "./pages/landing/LandingPage";

import ProtectedRoute from
    "./components/auth/ProtectedRoute";

import WorkspaceLayout from
    "./components/auth/WorkspaceLayout";

import AuthPage from
    "./pages/auth/AuthPage";

import Playground from
    "./pages/playground/Playground";

import HistoryPage from
    "./pages/history/HistoryPage";

import SavedQueriesPage from
    "./pages/saved/SavedQueriesPage";

import SessionsPage from
    "./pages/sessions/SessionsPage";

export default function App() {
    return (
        <AuthBootstrap>
            <Routes>
                <Route
                    path="/login"
                    element={
                        <AuthPage
                            key="login"
                            mode="login"
                        />
                    }
                />

                <Route
                    path="/register"
                    element={
                        <AuthPage
                            key="register"
                            mode="register"
                        />
                    }
                />
                <Route path="/" element={<LandingPage />} />

                <Route element={<ProtectedRoute />}>
                    <Route element={<WorkspaceLayout />}>
                        <Route
                            path="/playground"
                            element={<Playground />}
                        />

                        <Route
                            path="/history"
                            element={<HistoryPage />}
                        />

                        <Route
                            path="/saved"
                            element={<SavedQueriesPage />}
                        />

                        <Route
                            path="/sessions"
                            element={<SessionsPage />}
                        />
                    </Route>
                </Route>

                <Route
                    path="/"
                    element={
                        <Navigate
                            to="/playground"
                            replace
                        />
                    }
                />

                <Route
                    path="*"
                    element={
                        <Navigate
                            to="/playground"
                            replace
                        />
                    }
                />
            </Routes>
        </AuthBootstrap>
    );
}