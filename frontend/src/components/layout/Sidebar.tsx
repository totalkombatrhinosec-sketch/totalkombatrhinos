
import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuthStore } from '../../store/auth.store';
import { useUiStore } from '../../store/ui.store';
import { HiHome, HiUserGroup, HiClipboardList, HiCurrencyDollar, HiShoppingCart, HiAcademicCap, HiChartBar, HiCog, HiLogout, HiX } from 'react-icons/hi';
import './Sidebar.css';

export const Sidebar: React.FC = () => {
    const { user, logout } = useAuthStore();
    const { isSidebarOpen, setSidebarOpen } = useUiStore();
    const role = user?.role;

    const handleLogout = () => {
        logout();
    };

    const closeSidebar = () => {
        if (window.innerWidth < 1024) {
            setSidebarOpen(false);
        }
    };

    const renderLinks = () => {
        if (role === 'CLUB_OWNER') {
            return (
                <>
                    <NavLink to="/club/dashboard" className="sidebar__link" onClick={closeSidebar}>
                        <HiHome className="sidebar__icon" /> Dashboard
                    </NavLink>
                    <NavLink to="/club/students" className="sidebar__link" onClick={closeSidebar}>
                        <HiUserGroup className="sidebar__icon" /> Alumnos
                    </NavLink>
                    <NavLink to="/club/attendance" className="sidebar__link" onClick={closeSidebar}>
                        <HiClipboardList className="sidebar__icon" /> Asistencia
                    </NavLink>
                    <NavLink to="/club/payments" className="sidebar__link" onClick={closeSidebar}>
                        <HiCurrencyDollar className="sidebar__icon" /> Pagos
                    </NavLink>
                    <NavLink to="/club/ranking" className="sidebar__link" onClick={closeSidebar}>
                        <HiChartBar className="sidebar__icon" /> Ranking Interno
                    </NavLink>
                    <NavLink to="/club/ecommerce" className="sidebar__link" onClick={closeSidebar}>
                        <HiShoppingCart className="sidebar__icon" /> Tienda
                    </NavLink>
                    <NavLink to="/club/courses" className="sidebar__link" onClick={closeSidebar}>
                        <HiAcademicCap className="sidebar__icon" /> Cursos
                    </NavLink>
                </>
            );
        }

        if (role === 'STUDENT_PARENT') {
            return (
                <>
                    <NavLink to="/student/dashboard" className="sidebar__link" onClick={closeSidebar}>
                        <HiHome className="sidebar__icon" /> Dashboard
                    </NavLink>
                    <NavLink to="/student/attendance" className="sidebar__link" onClick={closeSidebar}>
                        <HiClipboardList className="sidebar__icon" /> Mis Asistencias
                    </NavLink>
                    <NavLink to="/student/payments" className="sidebar__link" onClick={closeSidebar}>
                        <HiCurrencyDollar className="sidebar__icon" /> Mis Pagos
                    </NavLink>
                    <NavLink to="/student/ranking" className="sidebar__link" onClick={closeSidebar}>
                        <HiChartBar className="sidebar__icon" /> Rankings
                    </NavLink>
                    <NavLink to="/student/store" className="sidebar__link" onClick={closeSidebar}>
                        <HiShoppingCart className="sidebar__icon" /> Tienda
                    </NavLink>
                    <NavLink to="/student/courses" className="sidebar__link" onClick={closeSidebar}>
                        <HiAcademicCap className="sidebar__icon" /> Cursos
                    </NavLink>
                </>
            );
        }

        return null;
    };

    return (
        <>
            {/* Mobile Overlay */}
            <div
                className={`sidebar-overlay ${isSidebarOpen ? 'open' : ''}`}
                onClick={() => setSidebarOpen(false)}
            />

            <aside className={`sidebar ${isSidebarOpen ? 'open' : ''}`}>
                <div className="sidebar__header">
                    <div className="sidebar__logo">
                        🥋 Taekwondo SaaS
                    </div>
                    <button className="sidebar__close-btn" onClick={() => setSidebarOpen(false)}>
                        <HiX />
                    </button>
                </div>

                <nav className="sidebar__nav">
                    {renderLinks()}
                </nav>

                <div className="sidebar__footer">
                    <button className="sidebar__logout" onClick={handleLogout}>
                        <HiLogout className="sidebar__icon" /> Cerrar Sesión
                    </button>
                </div>
            </aside>
        </>
    );
};
