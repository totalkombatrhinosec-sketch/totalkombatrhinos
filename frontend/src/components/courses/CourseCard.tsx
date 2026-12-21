import React from 'react';
import { Course } from '../../types/courses.types';
import './CourseCard.css';

interface CourseCardProps {
    course: Course;
    isEnrolled?: boolean;
    enrollmentStatus?: string;
    isSubmitting?: boolean;
    onView?: (course: Course) => void;
    onBuy?: (course: Course) => void;
}

export const CourseCard: React.FC<CourseCardProps> = ({
    course,
    isEnrolled = false,
    enrollmentStatus,
    isSubmitting = false,
    onView,
    onBuy,
}) => {
    return (
        <div className="course-card">
            <div className="course-image-placeholder">
                <span className="course-icon">📚</span>
            </div>
            <div className="course-content">
                <div className="course-header">
                    <span className={`course-badge ${course.isFree ? 'badge-free' : 'badge-paid'}`}>
                        {course.isFree ? 'Gratis' : `$${Number(course.price).toFixed(2)}`}
                    </span>
                    {course.beltRequired && (
                        <span className="course-belt-badge" style={{ borderColor: getBeltColor(course.beltRequired) }}>
                            Cinta {course.beltRequired}
                        </span>
                    )}
                </div>
                <h3 className="course-title">{course.title}</h3>
                <p className="course-description">{course.description}</p>
                <div className="course-footer">
                    <button
                        type="button"
                        onClick={() => onView?.(course)}
                        className="btn-view-course"
                    >
                        {isEnrolled
                            ? enrollmentStatus === 'COMPLETED'
                                ? 'Completado'
                                : 'Ver Curso (Inscrito)'
                            : 'Ver Curso'}
                    </button>
                    {!course.isFree && !isEnrolled && (
                        <button
                            type="button"
                            disabled={isSubmitting}
                            onClick={() => onBuy?.(course)}
                            className="btn-buy-course"
                        >
                            {isSubmitting ? 'Procesando...' : 'Comprar'}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

const getBeltColor = (belt: string) => {
    switch (belt.toLowerCase()) {
        case 'blanco': return '#e0e0e0';
        case 'amarillo': return '#f59e0b';
        case 'verde': return '#10b981';
        case 'azul': return '#3b82f6';
        case 'rojo': return '#ef4444';
        case 'negro': return '#1f2937';
        default: return '#9ca3af';
    }
};
