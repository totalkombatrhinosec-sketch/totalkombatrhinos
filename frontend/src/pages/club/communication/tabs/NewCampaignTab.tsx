import React, { useState, useEffect } from 'react';
import { FiMail, FiMessageCircle, FiBell, FiSend, FiFilter } from 'react-icons/fi';
import { studentsService } from '../../../../services/students.service';
import { communicationService } from '../../../../services/communication.service';
import Swal from 'sweetalert2';
import { PremiumSelect } from '../../../../components/ui/PremiumSelect';

export const NewCampaignTab: React.FC = () => {
    const [channel, setChannel] = useState<'whatsapp' | 'email' | 'push'>('push');
    const [audience, setAudience] = useState('all');
    const [title, setTitle] = useState('');
    const [message, setMessage] = useState('');
    const [students, setStudents] = useState<any[]>([]);
    const [isSending, setIsSending] = useState(false);

    useEffect(() => {
        studentsService.getAll({ page: 1, limit: 100 })
            .then(res => setStudents(res.data || []))
            .catch(() => {});
    }, []);

    const targetStudents = audience === 'active'
        ? students.filter(s => s.status === 'ACTIVE')
        : students;

    const handleSend = async () => {
        if (!message.trim()) {
            Swal.fire('Atención', 'Escribe el mensaje de la campaña.', 'info');
            return;
        }
        setIsSending(true);
        try {
            const recipientUserIds = targetStudents.map(s => s.userId).filter(Boolean);
            await communicationService.createCampaign({
                title: title.trim() || `Campaña ${channel.toUpperCase()}`,
                channel,
                audience,
                message: message.trim(),
                recipientUserIds,
            });
            Swal.fire({
                icon: 'success',
                title: '¡Campaña enviada!',
                text: `Se envió a ${recipientUserIds.length} destinatarios.`,
                timer: 1600,
                showConfirmButton: false,
            });
            setTitle('');
            setMessage('');
        } catch {
            Swal.fire('Error', 'No se pudo enviar la campaña', 'error');
        } finally {
            setIsSending(false);
        }
    };

    const handleWhatsAppClick = (phone: string, name: string) => {
        const text = encodeURIComponent(message || `Hola ${name}, te escribimos de tu club de Taekwondo.`);
        window.open(`https://wa.me/${phone.replace(/[^0-9]/g, '')}?text=${text}`, '_blank');
    };

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Paso 1: Configuración de Campaña */}
                <div className="lg:col-span-5 theme-card-luxury relative overflow-hidden p-6">
                    <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                    <div className="mb-6">
                        <h3 className="text-lg font-extrabold text-gray-900 flex items-center gap-2">
                            <span className="w-1 h-4 rounded-full bg-[var(--theme-primary)]" />
                            <FiFilter className="text-[var(--theme-primary)]" /> Configuración de Campaña
                        </h3>
                        <p className="text-sm text-gray-500 mt-1">Selecciona el canal y los destinatarios.</p>
                    </div>

                    <div className="space-y-6">
                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Canal de Envío</label>
                            <div className="grid grid-cols-3 gap-2.5">
                                <button
                                    onClick={() => setChannel('whatsapp')}
                                    className={`py-3 px-3 rounded-xl border flex flex-col items-center gap-2 transition-all ${channel === 'whatsapp' ? 'bg-red-50/50 border-[var(--theme-primary)] text-[var(--theme-primary)] shadow-sm' : 'bg-white border-gray-200 text-gray-500 hover:bg-gray-50'}`}
                                >
                                    <FiMessageCircle className="text-xl" />
                                    <span className="text-xs font-bold">WhatsApp</span>
                                </button>
                                <button
                                    onClick={() => setChannel('email')}
                                    className={`py-3 px-3 rounded-xl border flex flex-col items-center gap-2 transition-all ${channel === 'email' ? 'bg-red-50/50 border-[var(--theme-primary)] text-[var(--theme-primary)] shadow-sm' : 'bg-white border-gray-200 text-gray-500 hover:bg-gray-50'}`}
                                >
                                    <FiMail className="text-xl" />
                                    <span className="text-xs font-bold">Email</span>
                                </button>
                                <button
                                    onClick={() => setChannel('push')}
                                    className={`py-3 px-3 rounded-xl border flex flex-col items-center gap-2 transition-all ${channel === 'push' ? 'bg-red-50/50 border-[var(--theme-primary)] text-[var(--theme-primary)] shadow-sm' : 'bg-white border-gray-200 text-gray-500 hover:bg-gray-50'}`}
                                >
                                    <FiBell className="text-xl" />
                                    <span className="text-xs font-bold">Push App</span>
                                </button>
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2.5 flex items-center justify-between">
                                <span>Audiencia Objetivo</span>
                                <span className="text-[11px] font-bold text-gray-600 bg-gray-100 px-2.5 py-0.5 rounded-full">
                                    {targetStudents.length} alumnos
                                </span>
                            </label>
                            <PremiumSelect
                                value={audience}
                                onChange={(e) => setAudience(e.target.value)}
                                className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-semibold text-gray-700 outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/20 focus:border-[var(--theme-primary)] transition-all shadow-sm"
                            >
                                <option value="all">Todos los alumnos ({students.length})</option>
                                <option value="active">Solo alumnos activos</option>
                            </PremiumSelect>
                        </div>
                    </div>
                </div>

                {/* Paso 2: Redacción */}
                <div className="lg:col-span-7 theme-card-luxury relative overflow-hidden p-6 space-y-4">
                    <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                    <div>
                        <h3 className="text-lg font-extrabold text-gray-900 flex items-center gap-2">
                            <span className="w-1 h-4 rounded-full bg-[var(--theme-primary)]" />
                            <FiSend className="text-[var(--theme-primary)]" /> Redactar Mensaje
                        </h3>
                        <p className="text-sm text-gray-500 mt-1">Redacta el título y el contenido del comunicado.</p>
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Título / Asunto</label>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="Ej. Aviso importante de entrenamiento"
                            className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/20 focus:border-[var(--theme-primary)] transition-all shadow-sm"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Mensaje</label>
                        <textarea
                            rows={5}
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            placeholder="Escribe el comunicado para tus alumnos..."
                            className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/20 focus:border-[var(--theme-primary)] transition-all shadow-sm"
                        />
                    </div>

                    {channel === 'whatsapp' && targetStudents.length > 0 && (
                        <div className="pt-2">
                            <p className="text-xs font-bold text-gray-500 mb-2">Envío directo por WhatsApp:</p>
                            <div className="flex flex-wrap gap-2">
                                {targetStudents.slice(0, 8).map(st => {
                                    const name = st.user ? `${st.user.firstName} ${st.user.lastName}` : 'Alumno';
                                    return st.phone ? (
                                        <button
                                            key={st.id}
                                            type="button"
                                            onClick={() => handleWhatsAppClick(st.phone, name)}
                                            className="px-3 py-1.5 bg-green-50 hover:bg-green-100 text-green-700 border border-green-200/70 rounded-lg text-xs font-semibold transition-colors"
                                        >
                                            {name}
                                        </button>
                                    ) : null;
                                })}
                            </div>
                        </div>
                    )}

                    <div className="flex justify-end pt-4 border-t border-gray-100">
                        <button
                            onClick={handleSend}
                            disabled={isSending}
                            className="bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] hover:opacity-95 text-white px-6 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 shadow-sm disabled:opacity-60 transition-all"
                        >
                            <FiSend /> {isSending ? 'Enviando...' : 'Enviar Campaña'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
