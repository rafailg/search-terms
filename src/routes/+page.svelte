<script lang="ts">
	let term = '';
	let converted = '';
	let error = '';
	let loading = false;
	let copied = false;
	let allegroUrl = '';
	let olxUrl = '';

	const handleSubmit = async () => {
		error = '';
		copied = false;
		converted = '';
		allegroUrl = '';
		olxUrl = '';

		const cleaned = term.trim();
		if (!cleaned) {
			error = 'Please enter a search term to convert.';
			return;
		}

		loading = true;
		try {
			const response = await fetch('/api/convert', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ term: cleaned })
			});

			const payload = await response.json().catch(() => ({}));

			if (!response.ok) {
				throw new Error(payload?.message || payload?.error || 'Conversion failed.');
			}

			converted = payload.result;
			if (!converted) {
				throw new Error('No conversion returned.');
			}

			allegroUrl = `https://allegro.pl/listing?string=${encodeURIComponent(converted)}`;
			const olxSlug = converted.trim().replace(/\s+/g, '-');
			olxUrl = `https://www.olx.pl/oferty/q-${encodeURIComponent(olxSlug)}/`;
		} catch (err) {
			const message = err instanceof Error ? err.message : 'Unable to convert the search term.';
			error = message;
			converted = '';
			allegroUrl = '';
			olxUrl = '';
		} finally {
			loading = false;
		}
	};

	const copyToClipboard = async () => {
		if (!converted) return;
		await navigator.clipboard.writeText(converted);
		copied = true;
		setTimeout(() => (copied = false), 1500);
	};
</script>

<main class="min-h-screen bg-base-200 flex items-center justify-center px-4">
	<div class="max-w-3xl w-full text-center space-y-8">
		<div class="space-y-2">
			<p class="text-xs font-semibold uppercase tracking-[0.35em] text-primary">Polish online store helper</p>
			<h1 class="text-3xl sm:text-4xl font-bold text-base-content">
				Convert English queries to Polish-ready searches
			</h1>
			<p class="text-base text-base-content/70">Powered by Ollama (gemma2:2b).</p>
		</div>

		<form class="space-y-3" on:submit|preventDefault={handleSubmit}>
			<div class="flex flex-col sm:flex-row gap-3">
				<input
					class="input input-bordered input-lg w-full"
					name="term"
					placeholder="e.g. wireless noise cancelling headphones"
					bind:value={term}
					required
				/>
				<button class="btn btn-primary btn-lg w-full sm:w-auto" type="submit" disabled={loading}>
					{#if loading}
						<span class="loading loading-spinner"></span>
						Converting
					{:else}
						Convert
					{/if}
				</button>
			</div>
			<p class="text-sm text-base-content/70">Press Enter or click convert to convert the search query.</p>
		</form>

		{#if error}
			<div class="alert alert-error shadow-sm mx-auto max-w-3xl">
				<span>{error}</span>
			</div>
		{/if}

		{#if converted}
			<div class="card bg-base-100 shadow-xl border border-success/30 text-left">
				<div class="card-body gap-4">
					<p class="text-sm font-semibold text-success">Converted query</p>
					<p class="text-xl font-semibold text-success">{converted}</p>
					<div class="flex items-center gap-3 flex-wrap">
						<button class="btn btn-success btn-sm" type="button" on:click={copyToClipboard}>
							Copy
						</button>
						{#if allegroUrl}
							<a
								href={allegroUrl}
								target="_blank"
								rel="noopener noreferrer"
								class="btn btn-sm text-white border-0"
								style="background-color:#ff5a00"
							>
								Open in Allegro
							</a>
						{/if}
						{#if olxUrl}
							<a
								href={olxUrl}
								target="_blank"
								rel="noopener noreferrer"
								class="btn btn-sm text-white border-0"
								style="background-color:#23e5db"
							>
								Open in OLX
							</a>
						{/if}
						{#if copied}
							<span class="text-sm text-success">Copied!</span>
						{/if}
					</div>
				</div>
			</div>
		{/if}
	</div>
</main>
