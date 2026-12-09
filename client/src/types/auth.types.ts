export interface User {
    id: string;
    name: string;
    email: string;
    createdAt: string;
}

export interface LoginInput {
    email: string;
    password: string;
}

export interface RegisterInput extends LoginInput {
    name: string;
}

export interface AuthData {
    user: User;
    accessToken: string;
}

export interface ApiResponse<T> {
    success: boolean;
    message?: string;
    data: T;
}

export interface Session {
    id: string;
    user_agent: string | null;
    created_at: string;
    last_used_at: string;
    expires_at: string;
    current: boolean;
}