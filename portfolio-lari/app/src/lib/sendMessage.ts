export type ContactPayload = {
  nombre: string
  telefono: string
  email: string
  mensaje: string
  _gotcha?: string // trampa anti-spam: las personas no la ven, los bots sí la llenan
}

// Este link es público a propósito: cualquier formulario de Formspree lo muestra en su HTML
const ENDPOINT = 'https://formspree.io/f/maeovbyv'

export async function sendMessage(data: ContactPayload): Promise<void> {
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      ...data,
      _subject: `Nuevo mensaje de ${data.nombre} · loubre`, // asunto del mail (opcional)
    }),
  })

  if (!res.ok) {
    // Formspree devuelve los motivos del error en un arreglo "errors"
    let detail = ''
    try {
      const json = await res.json()
      if (Array.isArray(json.errors)) {
        detail = json.errors.map((e: { message: string }) => e.message).join(', ')
      }
    } catch {
      // la respuesta no era JSON
    }
    throw new Error(detail || `Error ${res.status}`)
  }
}