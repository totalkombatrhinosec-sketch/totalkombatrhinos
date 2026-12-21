
import React from 'react';
import { HiChevronLeft, HiChevronRight } from 'react-icons/hi';
import './Pagination.css';

interface PaginationProps {
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
}

export const Pagination: React.FC<PaginationProps> = ({
    currentPage,
    totalPages,
    onPageChange,
}) => {
    if (totalPages <= 1) return null;

    return (
        <div className="pagination">
            <button
                className="pagination__btn"
                onClick={() => onPageChange(currentPage - 1)}
                disabled={currentPage === 1}
                aria-label="Anterior"
            >
                <HiChevronLeft />
            </button>

            <span className="pagination__info">
                Página {currentPage} de {totalPages}
            </span>

            <button
                className="pagination__btn"
                onClick={() => onPageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                aria-label="Siguiente"
            >
                <HiChevronRight />
            </button>
        </div>
    );
};
