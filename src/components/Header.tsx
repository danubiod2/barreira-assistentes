import React, { useState, useRef, useEffect } from 'react';
import { Bell, User, Search, LogOut, Settings, User as UserIcon } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';
import { Link } from 'react-router-dom';

interface HeaderProps {
    userEmail?: string;
}

export function Header({ userEmail = 'admin@barreira.com' }: HeaderProps) {
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsDropdownOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [dropdownRef]);

    return (
        <header className="bg-background border-b border-border h-16 flex items-center justify-between px-6 transition-colors duration-300 relative z-20">
            {/* Search Bar (Optional, can be expanded later) */}
            <div className="flex items-center w-96">
                <div className="relative w-full">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                    <input
                        type="text"
                        placeholder="Buscar..."
                        className="w-full pl-10 pr-4 py-2 bg-muted/50 border-none rounded-lg text-sm focus:ring-2 focus:ring-primary text-foreground transition-colors placeholder:text-muted-foreground"
                    />
                </div>
            </div>

            {/* Right Actions */}
            <div className="flex items-center space-x-4">
                {/* Theme Toggle */}
                <ThemeToggle />

                {/* Notifications */}
                <button className="relative p-2 rounded-lg hover:bg-muted transition-colors text-muted-foreground">
                    <Bell className="w-5 h-5" />
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-destructive rounded-full border-2 border-background"></span>
                </button>

                {/* User Profile Dropdown */}
                <div className="relative" ref={dropdownRef}>
                    <button
                        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                        className="flex items-center space-x-3 pl-4 border-l border-border focus:outline-none"
                    >
                        <div className="text-right hidden md:block">
                            <p className="text-sm font-medium text-foreground">Administrador</p>
                            <p className="text-xs text-muted-foreground">{userEmail}</p>
                        </div>
                        <div className="h-10 w-10 rounded-full bg-muted overflow-hidden border border-border">
                            <img
                                src="https://github.com/shadcn.png"
                                alt="User Avatar"
                                className="h-full w-full object-cover"
                            />
                        </div>
                    </button>

                    {/* Dropdown Menu */}
                    {isDropdownOpen && (
                        <div className="absolute right-0 mt-2 w-56 bg-popover rounded-lg shadow-lg border border-border py-1 animate-fade-in">
                            <div className="px-4 py-3 border-b border-border md:hidden">
                                <p className="text-sm font-medium text-foreground">Administrador</p>
                                <p className="text-xs text-muted-foreground">{userEmail}</p>
                            </div>

                            <Link
                                to="/usuarios"
                                className="flex items-center space-x-2 px-4 py-2 text-sm text-foreground hover:bg-muted transition-colors"
                                onClick={() => setIsDropdownOpen(false)}
                            >
                                <UserIcon className="w-4 h-4" />
                                <span>Perfil</span>
                            </Link>

                            <Link
                                to="/configuracoes"
                                className="flex items-center space-x-2 px-4 py-2 text-sm text-foreground hover:bg-muted transition-colors"
                                onClick={() => setIsDropdownOpen(false)}
                            >
                                <Settings className="w-4 h-4" />
                                <span>Configurações</span>
                            </Link>

                            <div className="border-t border-border my-1"></div>

                            <button
                                className="w-full flex items-center space-x-2 px-4 py-2 text-sm text-destructive hover:bg-destructive/10 transition-colors"
                                onClick={() => {
                                    // Handle logout here if needed, or rely on sidebar logout
                                    // For now just close dropdown
                                    setIsDropdownOpen(false);
                                }}
                            >
                                <LogOut className="w-4 h-4" />
                                <span>Sair</span>
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}
