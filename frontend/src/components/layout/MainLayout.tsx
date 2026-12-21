
import React from 'react';
import { Loader } from '../ui/Loader/Loader';
import { useUiStore } from '../../store/ui.store';

interface MainLayoutProps {
    children: React.ReactNode;
}

export const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
    const { isGlobalLoading } = useUiStore();

    return (
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            {/* Header / Navbar for public site could go here */}
            <main style={{ flex: 1 }}>
                {children}
            </main>
            {/* Footer could go here */}

            {isGlobalLoading && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    width: '100vw',
                    height: '100vh',
                    background: 'rgba(0,0,0,0.7)',
                    zIndex: 9999,
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    backdropFilter: 'blur(4px)'
                }}>
                    <Loader size="lg" />
                </div>
            )}
        </div>
    );
};
