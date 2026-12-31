const SEND_TIMEOUT_MS = 30000;

/**
 * Sends a contact message to the form service (Formspree), as JSON.
 * Resolves only if the service explicitly confirms that it accepted the message. An HTTP success
 * status isn't enough, because a service can reply with one without having accepted the message.
 *
 * @param endpoint The form service's URL
 * @param fields The fields to send
 * @throws {Error} if the message was not confirmed as accepted
 */
export async function sendContactMessage(
  endpoint: string,
  fields: Record<string, string>
): Promise<void> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), SEND_TIMEOUT_MS);

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(fields),
      signal: controller.signal,
    });
    const reply = (await response.json()) as { ok?: unknown } | null;

    if (!response.ok || reply?.ok !== true) {
      throw new Error(`Message not confirmed by the form service (HTTP ${response.status})`);
    }
  } finally {
    clearTimeout(timer);
  }
}
