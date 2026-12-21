
import React, { useContext } from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { Loader } from '../ui/Loader/Loader';
import { useUiStore } from '../../store/ui.store';
import { StudentShellContext } from './StudentLayout';
import './DashboardLayout.css';

interface DashboardLayoutProps {
    children: React.ReactNode;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
    const isInsideStudentShell = useContext(StudentShellContext);
    const { isGlobalLoading } = useUiStore();

    if (isInsideStudentShell) {
        return <>{children}</>;
    }

    return (
        <div className="dashboard-layout">
            <Sidebar />

            <div className="dashboard-layout__main">
                <Header />
                <main className="dashboard-layout__content">
                    {children}
                </main>
            </div>

            {isGlobalLoading && (
                <div className="global-loader-overlay">
                    <Loader size="lg" text="Cargando..." />
                </div>
            )}
        </div>
    );
};
