import React from 'react';
import { FiSearch, FiFilter, FiCalendar, FiPlus, FiArrowRight } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import { PremiumSelect } from '../../../../components/ui/PremiumSelect';

const examsData = [
    { id: 1, title: 'Examen Cinturón Azul - Rojo', date: '01 Jun 2024', degree: 'Azul → Rojo', candidates: 5, evaluated: 5, status: 'Próximo', instructor: 'Kwan Morales', location: 'Dojo Central' },
    { id: 2, title: 'Examen Cinturón Verde - Azul', date: '08 Jun 2024', degree: 'Verde → Azul', candidates: 6, evaluated: 0, status: 'Próximo', instructor: 'Sabum Laura', location: 'Dojo Central' },
    { id: 3, title: 'Examen Cinturón Amarillo - Verde', date: '15 Jun 2024', degree: 'Amarillo → Verde', candidates: 7, evaluated: 0, status: 'Próximo', instructor: 'Sabum Alejandro', location: 'Dojo Norte' },
    { id: 4, title: 'Examen Mayo', date: '18 May 2024', degree: 'Verde → Azul', candidates: 8, evaluated: 8, status: 'Finalizado', instructor: 'Sabum Laura', location: 'Dojo Central' },
];

export const TaekwondoExamsTab: React.FC = () => {
    const navigate = useNavigate();

    return (
        <div className="theme-card-luxury overflow-hidden flex flex-col min-h-[600px]">
            
            {/* Header & Actions */}
            <div className="p-6 border-b border-gray-100 flex flex-wrap justify-between items-center gap-4 bg-gray-50/50">
                <div className="flex flex-wrap gap-3">
                    <div className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 rounded-xl shadow-sm">
                        <span className="text-[10px] font-bold text-gray-400 uppercase">Mes</span>
                        <PremiumSelect className="text-sm font-semibold text-gray-700 border-none outline-none bg-transparent">
                            <option>Todos</option>
                            <option>Junio 2024</option>
                            <option>Mayo 2024</option>
                        </PremiumSelect>
                    </div>
                    <div className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 rounded-xl shadow-sm">
                        <span className="text-[10px] font-bold text-gray-400 uppercase">Grado</span>
                        <PremiumSelect className="text-sm font-semibold text-gray-700 border-none outline-none bg-transparent">
                            <option>Todos</option>
                            <option>Rojo</option>
                            <option>Azul</option>
                        </PremiumSelect>
                    </div>
                    <button className="p-2 border border-gray-200 rounded-xl bg-white shadow-sm hover:bg-gray-50 transition-colors text-gray-500">
                        <FiFilter />
                    </button>
                </div>

                <div className="flex gap-3 relative w-full sm:w-auto">
                    <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input 
                        type="text" 
                        placeholder="Buscar examen..." 
                        className="w-full sm:w-64 pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-sm outline-none focus:border-[var(--theme-primary)] shadow-sm transition-colors"
                    />
                </div>
            </div>

            {/* List */}
            <div className="flex-1 overflow-auto p-6 bg-gray-50/30">
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {/* Crear Nuevo Examen Card */}
                    <div className="border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center p-8 text-center hover:bg-gray-50 hover:border-gray-300 transition-all cursor-pointer min-h-[220px]">
                        <div className="w-12 h-12 rounded-full bg-red-50 text-[var(--theme-primary)] flex items-center justify-center mb-4">
                            <FiPlus className="text-2xl" />
                        </div>
                        <h4 className="font-bold text-gray-800">Crear nuevo examen</h4>
                        <p className="text-xs text-gray-500 mt-2">Configura un nuevo evento de promoción de cinturones.</p>
                    </div>

                    {/* Examen Cards */}
                    {examsData.map(exam => (
                        <div 
                            key={exam.id} 
                            onClick={() => navigate(`/club/taekwondo/exams/${exam.id}`)}
                            className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow cursor-pointer relative group flex flex-col"
                        >
                            <div className="flex justify-between items-start mb-4">
                                <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider ${
                                    exam.status === 'Próximo' ? 'bg-red-50 text-[var(--theme-primary)] border border-red-100' : 'bg-gray-100 text-gray-600 border border-gray-200'
                                }`}>
                                    {exam.status}
                                </span>
                                <div className="text-right">
                                    <p className="font-bold text-gray-800 text-sm flex items-center gap-1.5 justify-end">
                                        <FiCalendar className="text-gray-400" /> {exam.date.split(' ')[0]} {exam.date.split(' ')[1]}
                                    </p>
                                </div>
                            </div>

                            <h3 className="font-bold text-lg text-gray-900 leading-tight mb-2 group-hover:text-[var(--theme-primary)] transition-colors">{exam.title}</h3>
                            
                            <div className="flex gap-2 items-center mb-4">
                                <span className="text-xs font-semibold text-gray-600 bg-gray-100 px-2 py-1 rounded-md border border-gray-200">
                                    {exam.degree}
                                </span>
                            </div>

                            <div className="mt-auto grid grid-cols-2 gap-4 pt-4 border-t border-gray-50">
                                <div>
                                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-0.5">Candidatos</p>
                                    <p className="font-bold text-gray-700">{exam.candidates}</p>
                                </div>
                                <div>
                                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-0.5">Evaluados</p>
                                    <p className="font-bold text-gray-700">{exam.evaluated} / {exam.candidates}</p>
                                </div>
                            </div>

                            {/* Hover overlay indicator */}
                            <div className="absolute top-1/2 -right-4 -translate-y-1/2 opacity-0 group-hover:opacity-100 group-hover:right-4 transition-all text-[var(--theme-primary)]">
                                <FiArrowRight className="text-xl" />
                            </div>
                        </div>
                    ))}
                </div>
            </div>

        </div>
    );
};
