import React from 'react';
import { FiCheckCircle, FiClock, FiSearch, FiFilter } from 'react-icons/fi';
import { PremiumSelect } from '../../../../components/ui/PremiumSelect';

const evaluationsData = [
    { id: 1, student: 'Juan Morales', exam: 'Junio', degree: 'Azul', note: '8.8', instructor: 'Kwan Morales', status: 'Aprobado', date: 'Ayer' },
    { id: 2, student: 'María López', exam: 'Junio', degree: 'Azul', note: '8.5', instructor: 'Sabum Laura', status: 'Aprobado', date: 'Ayer' },
    { id: 3, student: 'Diego Ruiz', exam: 'Junio', degree: 'Azul', note: '—', instructor: 'Kwan Morales', status: 'Pendiente', date: '—' },
    { id: 4, student: 'Carlos Pérez', exam: 'Junio', degree: 'Verde', note: '6.5', instructor: 'Sabum Laura', status: 'Reprobado', date: '01 Jun' },
    { id: 5, student: 'Valentina Pérez', exam: 'Mayo', degree: 'Amarillo', note: '9.2', instructor: 'Sabum Alejandro', status: 'Aprobado', date: '18 May' },
];

export const TaekwondoEvaluationsTab: React.FC = () => {
    return (
        <div className="theme-card-luxury overflow-hidden flex flex-col min-h-[600px]">
            
            {/* Header & KPIs */}
            <div className="grid grid-cols-2 md:grid-cols-4 border-b border-gray-100">
                <div className="p-6 border-r border-gray-100 bg-gray-50/30">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Pendientes</p>
                    <p className="text-3xl font-black text-gray-900">16</p>
                </div>
                <div className="p-6 border-r border-gray-100 bg-gray-50/30">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Realizadas</p>
                    <p className="text-3xl font-black text-gray-900">84</p>
                </div>
                <div className="p-6 border-r border-gray-100 bg-gray-50/30">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Promedio</p>
                    <p className="text-3xl font-black text-gray-900">8.2<span className="text-sm text-gray-400 font-medium">/10</span></p>
                </div>
                <div className="p-6 bg-gray-50/30">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Aprobación</p>
                    <p className="text-3xl font-black text-gray-900">92%</p>
                </div>
            </div>

            {/* Filters */}
            <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-white">
                <div className="flex gap-2">
                    <PremiumSelect className="px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 outline-none">
                        <option>Examen: Todos</option>
                        <option>Junio 2024</option>
                    </PremiumSelect>
                    <PremiumSelect className="px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 outline-none hidden md:block">
                        <option>Estado: Todos</option>
                        <option>Pendientes</option>
                        <option>Aprobados</option>
                    </PremiumSelect>
                </div>
                <div className="relative w-64">
                    <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input 
                        type="text" 
                        placeholder="Buscar alumno..." 
                        className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:border-[var(--theme-primary)] transition-colors"
                    />
                </div>
            </div>

            {/* List */}
            <div className="flex-1 overflow-auto">
                <table className="w-full text-left text-sm">
                    <thead className="bg-gray-50/80 sticky top-0 z-10 backdrop-blur-sm">
                        <tr className="text-[10px] uppercase text-gray-400 font-bold border-b border-gray-100">
                            <th className="p-4 pl-6">Alumno</th>
                            <th className="p-4">Examen</th>
                            <th className="p-4">Grado actual</th>
                            <th className="p-4 text-center">Nota</th>
                            <th className="p-4 text-center">Estado</th>
                            <th className="p-4 pr-6 text-right">Acción</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                        {evaluationsData.map((ev) => (
                            <tr key={ev.id} className="hover:bg-gray-50/50 transition-colors">
                                <td className="p-4 pl-6">
                                    <div className="flex items-center gap-3">
                                        <img 
                                            src={`https://ui-avatars.com/api/?name=${ev.student.replace(' ', '+')}&size=32`} 
                                            className="w-8 h-8 rounded-full border border-gray-200"
                                            alt=""
                                        />
                                        <div>
                                            <p className="font-bold text-gray-800">{ev.student}</p>
                                            <p className="text-[10px] text-gray-500">Instructor: {ev.instructor}</p>
                                        </div>
                                    </div>
                                </td>
                                <td className="p-4 font-medium text-gray-600">{ev.exam}</td>
                                <td className="p-4 font-semibold text-gray-700">{ev.degree}</td>
                                <td className="p-4 text-center">
                                    <span className={`font-black ${ev.note === '—' ? 'text-gray-400' : 'text-gray-900'}`}>{ev.note}</span>
                                </td>
                                <td className="p-4 text-center">
                                    {ev.status === 'Aprobado' && <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-green-700 bg-green-50 px-2 py-1 rounded border border-green-100"><FiCheckCircle /> Aprobado</span>}
                                    {ev.status === 'Reprobado' && <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-red-700 bg-red-50 px-2 py-1 rounded border border-red-100">Reprobado</span>}
                                    {ev.status === 'Pendiente' && <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-orange-700 bg-orange-50 px-2 py-1 rounded border border-orange-100"><FiClock /> Pendiente</span>}
                                </td>
                                <td className="p-4 pr-6 text-right">
                                    {ev.status === 'Pendiente' ? (
                                        <button className="px-4 py-1.5 bg-[var(--theme-primary)] text-white rounded-lg text-xs font-bold shadow-sm hover:bg-[var(--theme-primary-dark)] transition-colors">Evaluar</button>
                                    ) : (
                                        <button className="px-4 py-1.5 bg-white border border-gray-200 text-gray-700 rounded-lg text-xs font-bold hover:bg-gray-50 transition-colors">Ver ficha</button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};
