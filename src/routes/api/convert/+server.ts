import { json, error, type RequestHandler } from '@sveltejs/kit';

const OLLAMA_URL = 'http://localhost:11434/api/chat';

const systemPrompt = `You convert English shopping or product search phrases into concise Polish search queries for a Polish e-commerce site.
Rules:
- Output only the final Polish search string, no quotes, no labels.
- Keep brand names unchanged; translate product descriptors.
- Prefer 3-7 words, remove filler, avoid punctuation.
- If the input is not a product/search intent (e.g., greetings, empty, nonsense), output exactly: Brak prawidlowego zapytania
- Respond in plain text only.`;

export const POST: RequestHandler = async ({ request }) => {
	const { term } = (await request.json().catch(() => ({}))) as { term?: string };

	if (!term || typeof term !== 'string' || !term.trim()) {
		throw error(400, 'Please provide a search term.');
	}

	const userContent = term.trim();

	try {
		const response = await fetch(OLLAMA_URL, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				model: 'gemma2:2b',
				messages: [
					{ role: 'system', content: systemPrompt },
					{ role: 'user', content: userContent }
				],
				stream: false,
				temperature: 0.2
			})
		});

		if (!response.ok) {
			const body = await response.text();
			throw error(response.status, body || 'Ollama request failed.');
		}

		const data = await response.json();
		const content: string | undefined = data?.message?.content?.trim?.() ?? data?.response?.trim?.();

		if (!content) {
			throw error(502, 'No content returned from the model.');
		}

		return json({ result: content });
	} catch (err) {
		if (err instanceof Response) {
			throw err;
		}

		if (err instanceof Error && 'status' in err) {
			throw err as unknown as Error;
		}

		console.error('Ollama request failed', err);
		throw error(500, 'Failed to convert search term. Is Ollama running?');
	}
};
