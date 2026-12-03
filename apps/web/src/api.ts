export type Resultado<T> = { ok: true; data: T } | { ok: false; code: string; message: string };

/** Llama a la API con la cabecera X-Usuario-Id del usuario de demo seleccionado (US-8 CA4). */
export async function llamar<T>(usuarioId: string, ruta: string, init?: { method?: string; body?: unknown }): Promise<Resultado<T>> {
  const headers: Record<string, string> = { 'X-Usuario-Id': usuarioId };
  if (init?.body !== undefined) headers['Content-Type'] = 'application/json';
  const res = await fetch(`/api${ruta}`, {
    method: init?.method ?? 'GET',
    headers,
    body: init?.body !== undefined ? JSON.stringify(init.body) : undefined,
  });
  const json = (await res.json().catch(() => ({}))) as unknown;
  if (res.ok) return { ok: true, data: json as T };
  const err = json as { code?: string; message?: string };
  return { ok: false, code: err.code ?? 'ERROR', message: err.message ?? `HTTP ${res.status}` };
}
