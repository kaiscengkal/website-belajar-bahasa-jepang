
import { auth } from './firebase';

export async function apiRequest<T>(
  path: string,
  options: {
    method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
    body?: unknown;
    requireToken?: boolean;
  } = {}
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (options.requireToken) {
    const user = auth.currentUser;

    if (!user) {
      throw new Error('Sesi login tidak ditemukan. Silakan login kembali.');
    }

    const token = await user.getIdToken();
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(path, {
    method: options.method ?? 'GET',
    headers,
    body: options.body !== undefined
      ? JSON.stringify(options.body)
      : undefined,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.error || `Permintaan gagal (${res.status}).`);
  }

  return data as T;
}
