const API_BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');

export class ApiError extends Error {
  status: number;
  details?: Array<{ field: string; message: string }>;

  constructor(message: string, status: number, details?: Array<{ field: string; message: string }>) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

async function request<T>(
  endpoint: string,
  options: RequestInit & { token?: string | null } = {}
): Promise<T> {
  const { token, headers, ...rest } = options;
  const reqHeaders: Record<string, string> = {
    Accept: 'application/json',
    ...(headers as Record<string, string>),
  };

  if (!(rest.body instanceof FormData) && !reqHeaders['Content-Type']) {
    reqHeaders['Content-Type'] = 'application/json';
  }
  if (token) {
    reqHeaders.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...rest,
    headers: reqHeaders,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new ApiError(
      data?.error || 'Ocurrió un error al comunicarse con el servidor.',
      response.status,
      data?.details
    );
  }
  return data as T;
}

export const api = {
  getConfig: () => request<{ company: any; database_mode: string; payment_gateway: any }>('/config'),

  getDestinations: (params?: { region?: string; search?: string; featured?: boolean }) => {
    const qs = new URLSearchParams();
    if (params?.region) qs.set('region', params.region);
    if (params?.search) qs.set('search', params.search);
    if (params?.featured) qs.set('featured', 'true');
    const query = qs.toString() ? `?${qs.toString()}` : '';
    return request<{ destinations: any[] }>(`/destinations${query}`);
  },

  getDestination: (idOrSlug: string) =>
    request<{ destination: any }>(`/destinations/${encodeURIComponent(idOrSlug)}`),

  getVehicles: (params?: { minCapacity?: number; available?: boolean }) => {
    const qs = new URLSearchParams();
    if (params?.minCapacity) qs.set('minCapacity', String(params.minCapacity));
    if (params?.available) qs.set('available', 'true');
    const query = qs.toString() ? `?${qs.toString()}` : '';
    return request<{ vehicles: any[] }>(`/vehicles${query}`);
  },

  createBooking: (payload: Record<string, unknown>) =>
    request<{ booking: any; message: string }>('/bookings', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  lookupBooking: (booking_code: string, customer_email: string) =>
    request<{ booking: any; payments: any[] }>('/bookings/lookup', {
      method: 'POST',
      body: JSON.stringify({ booking_code, customer_email }),
    }),

  initiatePayment: (booking_code: string, customer_email: string) =>
    request<{
      mode: string;
      checkout_ready: boolean;
      checkout_url?: string;
      payment: any;
      gateway: any;
      notice?: string;
    }>('/payments/initiate', {
      method: 'POST',
      body: JSON.stringify({ booking_code, customer_email }),
    }),

  verifyPaymentReturn: (transaction_id: string, reference?: string) =>
    request<{ verified: boolean; payment: any; booking: any }>('/payments/verify-return', {
      method: 'POST',
      body: JSON.stringify({ transaction_id, reference }),
    }),

  sendContactMessage: (payload: Record<string, unknown>) =>
    request<{ message: string; contact_id: string }>('/contact', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // --- ADMIN ---
  adminLogin: (email: string, password: string) =>
    request<{ token: string; user: any; auth_mode: string }>('/admin/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  adminMe: (token: string) =>
    request<{ user: any; database_mode: string }>('/admin/me', { token }),

  adminDashboard: (token: string) =>
    request<{ stats: any; recent_bookings: any[]; database_mode: string }>('/admin/dashboard', {
      token,
    }),

  adminBookings: (token: string) => request<{ bookings: any[] }>('/admin/bookings', { token }),

  adminUpdateBookingStatus: (token: string, id: string, status: string) =>
    request<{ booking: any }>(`/admin/bookings/${id}/status`, {
      method: 'PATCH',
      token,
      body: JSON.stringify({ status }),
    }),

  adminPayments: (token: string) => request<{ payments: any[] }>('/admin/payments', { token }),

  adminDestinations: (token: string) =>
    request<{ destinations: any[] }>('/admin/destinations', { token }),

  adminCreateDestination: (token: string, payload: Record<string, unknown>) =>
    request<{ destination: any }>('/admin/destinations', {
      method: 'POST',
      token,
      body: JSON.stringify(payload),
    }),

  adminUpdateDestination: (token: string, id: string, payload: Record<string, unknown>) =>
    request<{ destination: any }>(`/admin/destinations/${id}`, {
      method: 'PUT',
      token,
      body: JSON.stringify(payload),
    }),

  adminDeleteDestination: (token: string, id: string) =>
    request<{ deleted: boolean }>(`/admin/destinations/${id}`, {
      method: 'DELETE',
      token,
    }),

  adminVehicles: (token: string) => request<{ vehicles: any[] }>('/admin/vehicles', { token }),

  adminCreateVehicle: (token: string, payload: Record<string, unknown>) =>
    request<{ vehicle: any }>('/admin/vehicles', {
      method: 'POST',
      token,
      body: JSON.stringify(payload),
    }),

  adminUpdateVehicle: (token: string, id: string, payload: Record<string, unknown>) =>
    request<{ vehicle: any }>(`/admin/vehicles/${id}`, {
      method: 'PUT',
      token,
      body: JSON.stringify(payload),
    }),

  adminDeleteVehicle: (token: string, id: string) =>
    request<{ deleted: boolean }>(`/admin/vehicles/${id}`, {
      method: 'DELETE',
      token,
    }),

  adminUpdateSettings: (token: string, payload: Record<string, unknown>) =>
    request<{ settings: any }>('/admin/settings', {
      method: 'PUT',
      token,
      body: JSON.stringify(payload),
    }),

  adminMessages: (token: string) => request<{ messages: any[] }>('/admin/messages', { token }),

  adminUpdateMessageStatus: (token: string, id: string, status: string) =>
    request<{ message: any }>(`/admin/messages/${id}`, {
      method: 'PATCH',
      token,
      body: JSON.stringify({ status }),
    }),

  adminUploadImage: (token: string, file: File) => {
    const formData = new FormData();
    formData.append('image', file);
    return request<{ url: string; storage: string }>('/admin/upload', {
      method: 'POST',
      token,
      body: formData,
    });
  },
};
