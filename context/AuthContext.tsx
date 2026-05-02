import React, { createContext, useContext, useEffect, useState } from 'react';
import { User } from '../types';
import {
    loadUser,
    saveUser,
    removeUser,
    loadRegisteredUsers,
    saveRegisteredUsers,
} from '../utils/storage';

interface AuthContextType {
    user: User | null;
    isLoaded: boolean;
    login: (email: string, password: string) => Promise<string | null>;
    register: (
        fullName: string,
        email: string,
        phone: string,
        password: string
    ) => Promise<string | null>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
                                                                          children,
                                                                      }) => {
    const [user, setUser] = useState<User | null>(null);
    const [isLoaded, setIsLoaded] = useState(false);

    useEffect(() => {
        loadUser().then(u => {
            setUser(u);
            setIsLoaded(true);
        });
    }, []);

    const login = async (
        email: string,
        password: string
    ): Promise<string | null> => {
        const users = await loadRegisteredUsers();
        const found = users.find(
            u =>
                u.email.toLowerCase() === email.toLowerCase() &&
                u.password === password
        );
        if (!found) return 'Invalid email or password';
        const { password: _, ...userWithoutPassword } = found;
        setUser(userWithoutPassword);
        await saveUser(userWithoutPassword);
        return null;
    };

    const register = async (
        fullName: string,
        email: string,
        phone: string,
        password: string
    ): Promise<string | null> => {
        const users = await loadRegisteredUsers();
        const exists = users.find(
            u => u.email.toLowerCase() === email.toLowerCase()
        );
        if (exists) return 'An account with this email already exists';

        const newUser: User & { password: string } = {
            id: Math.random().toString(36).slice(2),
            fullName,
            email,
            phone,
            createdAt: new Date().toISOString(),
            password,
        };

        await saveRegisteredUsers([...users, newUser]);
        const { password: _, ...userWithoutPassword } = newUser;
        setUser(userWithoutPassword);
        await saveUser(userWithoutPassword);
        return null;
    };

    const logout = async () => {
        await removeUser();
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, isLoaded, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used within AuthProvider');
    return ctx;
};