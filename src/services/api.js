import { MOCK_UNITS } from '../data/mockData';

const API_BASE_URL = 'http://localhost:4000/api/v1';

const getToken = () => localStorage.getItem('kontrakhub_token');

export const setToken = (token) => {
  if (token) {
    localStorage.setItem('kontrakhub_token', token);
  } else {
    localStorage.removeItem('kontrakhub_token');
  }
};

async function request(endpoint, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const payload = await response.json();
  if (!response.ok || !payload.sukses) {
    throw new Error(payload.pesan || 'Terjadi kesalahan pada server');
  }
  return payload;
}

export async function login(email, password) {
  try {
    const res = await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, kata_sandi: password }),
    });
    setToken(res.data.token);
    return { user: res.data.pengguna || { email, peran: 'pemilik' }, mode: 'live' };
  } catch {
    if (email === 'test@gmail.com' && password === '1234') {
      const demoUser = {
        email: 'test@gmail.com',
        peran: 'pemilik',
      };
      setToken('demo-token');
      localStorage.setItem('kontrakhub_demo_user', JSON.stringify(demoUser));
      return { user: demoUser, mode: 'demo' };
    }
    throw new Error('Email atau kata sandi salah (Mode Demo: test@gmail.com / 1234)');
  }
}

export async function getCurrentUser() {
  const token = getToken();
  if (!token) return null;

  if (token === 'demo-token') {
    const saved = localStorage.getItem('kontrakhub_demo_user');
    return saved ? JSON.parse(saved) : { email: 'test@gmail.com', peran: 'pemilik' };
  }

  try {
    const res = await request('/auth/me');
    return res.data;
  } catch {
    return null;
  }
}

export function logout() {
  setToken(null);
  localStorage.removeItem('kontrakhub_demo_user');
}

export async function getDashboardData() {
  const token = getToken();
  let units = MOCK_UNITS;
  let source = 'demo';

  if (token && token !== 'demo-token') {
    try {
      const res = await request('/unit');
      if (Array.isArray(res.data) && res.data.length > 0) {
        source = 'live';
        units = res.data.map((u) => {
          const mockMatch = MOCK_UNITS.find((m) => m.kodeUnit === u.kodeUnit) || {};
          return {
            ...mockMatch,
            idUnit: u.idUnit,
            kodeUnit: u.kodeUnit,
            hargaPerBulan: u.hargaPerBulan ?? null,
            kamarTidur: u.kamarTidur,
            kamarMandi: u.kamarMandi,
            dapur: u.dapur,
            lebarUnit: u.lebarUnit,
            status: u.status,
          };
        });
      }
    } catch {
      source = 'demo';
    }
  }

  return { units, source };
}
