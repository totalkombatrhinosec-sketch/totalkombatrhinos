import api from './api';

export interface Event {
  id: string;
  clubId: string;
  name: string;
  description: string;
  date: string;
  pointsReward: number;
  type: string;
  status: string;
  location: string;
  latitude?: number;
  longitude?: number;
  totalSpots: number;
  takenSpots: number;
  price: number;
  externalCost?: number;
  imageUrl: string;
}

export interface EventParticipation {
  id: string;
  eventId: string;
  studentId: string;
  paymentStatus: string;
  paymentId?: string | null;
  amountPaid?: number | null;
  clubProfit?: number | null;
  role?: string;
  category?: string;
  result?: string;
  registrationDate: string;
  event?: Event;
  student?: {
    id: string;
    customId?: string;
    beltLevel?: string;
    user?: {
      firstName: string;
      lastName: string;
      email: string;
    };
  };
}

export interface EventPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PaginatedEventsResponse {
  data: Event[];
  pagination: EventPagination;
}

export interface EventsFilterParams {
  clubId?: string;
  page?: number;
  limit?: number;
  statusGroup?: 'upcoming' | 'past';
  search?: string;
}

export const eventsService = {
  getAll: (params?: EventsFilterParams | string) => {
    const queryParams = typeof params === 'string' ? { clubId: params } : (params || {});
    return api.get<any>('/events', { params: queryParams });
  },
  
  getById: (id: string) => {
    return api.get<Event>(`/events/${id}`);
  },

  create: (data: Partial<Event>) => {
    return api.post<Event>('/events', data);
  },

  update: (id: string, data: Partial<Event>) => {
    return api.put<Event>(`/events/${id}`, data);
  },

  uploadImage: (id: string, file: File) => {
    const formData = new FormData();
    formData.append('image', file);
    return api.post<Event>(`/events/${id}/image`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  delete: (id: string) => {
    return api.delete(`/events/${id}`);
  },

  getParticipations: (eventId: string) => {
    return api.get<EventParticipation[]>(`/events/${eventId}/participations`);
  },

  getClubParticipations: () => {
    return api.get<any[]>('/events/participations/all');
  },

  getStudentParticipations: (studentId: string) => {
    return api.get<EventParticipation[]>(`/events/student/${studentId}/participations`);
  },

  addParticipation: (
    eventId: string, 
    studentId: string, 
    paymentStatus: string = 'pagado',
    extra?: { role?: string; category?: string; result?: string; paymentMethod?: string }
  ) => {
    return api.post<EventParticipation>(`/events/${eventId}/participations`, { 
      studentId, 
      paymentStatus,
      ...extra 
    });
  },

  updateParticipation: (
    eventId: string, 
    participationId: string, 
    data: Partial<EventParticipation> & { paymentMethod?: string }
  ) => {
    return api.patch<EventParticipation>(`/events/${eventId}/participations/${participationId}`, data);
  },

  removeParticipation: (eventId: string, participationId: string) => {
    return api.delete(`/events/${eventId}/participations/${participationId}`);
  }
};

