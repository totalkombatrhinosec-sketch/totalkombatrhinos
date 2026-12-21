import React from 'react';
import type { ClassGroup } from '../../../../services/classes.service';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

interface Props {
    classData?: ClassGroup | null;
}

export const ClassHistoryTab: React.FC<Props> = ({ classData }) => {
    const enrolled = classData?.enrolledStudents || [];
    return (
        <div className="theme-card-luxury p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Historial de Inscripciones</h3>
            {enrolled.length === 0 ? (
                <p className="text-sm text-gray-400">No hay movimientos registrados para esta clase.</p>
            ) : (
                <div className="divide-y divide-gray-50">
                    {enrolled.map((item: any) => {
                        const st = item.student;
                        const name = st?.user ? `${st.user.firstName} ${st.user.lastName}` : 'Alumno';
                        return (
                            <div key={item.enrollmentId || st?.id} className="py-3 flex items-center justify-between text-sm">
                                <span className="font-medium text-gray-800">{name} se unió a {classData?.name}</span>
                                <span className="text-xs text-gray-400">
                                    {item.enrolledAt ? format(new Date(item.enrolledAt), 'dd MMM yyyy', { locale: es }) : ''}
                                </span>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};
