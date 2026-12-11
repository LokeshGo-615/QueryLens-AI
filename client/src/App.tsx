
import {
    Routes,
    Route,
    Navigate,
} from "react-router-dom";

import AuthBootstrap from
    "./components/auth/AuthBootstrap";

import LandingPage from
    "./pages/landing/LandingPage";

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

import SchemaPage from
    "./pages/workspace/SchemaPage";

export default function App() {
    return (
        <AuthBootstrap>
            <Routes>

                {/* Public Routes */}

                <Route
                    path="/"
                    element={<LandingPage />}
                />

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

                {/* Protected Routes */}

                <Route element={<ProtectedRoute />}>

                    <Route element={<WorkspaceLayout />}>

                        <Route
                            path="/workspace"
                            element={
                                <Navigate
                                    to="/playground"
                                    replace
                                />
                            }
                        />

                        <Route
                            path="/playground"
                            element={<Playground />}
                        />

                        <Route
                            path="/schema"
                            element={<SchemaPage />}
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

                {/* Fallback Route */}

                <Route
                    path="*"
                    element={
                        <Navigate
                            to="/"
                            replace
                        />
                    }
                />

            </Routes>
        </AuthBootstrap>
    );
}
