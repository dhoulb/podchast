// An item: one thing added to 🍖 PODCHAST. Saved as JSON in items/<id>, and a smaller copy in its customMetadata.

export type Status = "queued" | "processing" | "done" | "failed";
export type Item = {
	id: string;
	url: string;
	status: Status;
	created: string;
	title?: string;
	byline?: string;
	site?: string;
	excerpt?: string;
	bytes?: number;
	duration?: number;
	engine?: string;
	chars?: number;
	error?: string;
	updated?: string;
	part?: number; // Set on long articles that are split into several episodes.
	parts?: number;
	words?: number;
	image?: string; // Article image (og:image), used as episode art.
	lang?: string; // Language of the page, such as "en-GB" (from <html lang>, og:locale or Content-Language). The clarifications use it.
	chapters?: number;
	text?: boolean; // Made from text sent to /add, not from a web page.
	saved?: boolean; // A copy of the text is kept forever in read/<id>.md.
	pdf?: boolean; // The original PDF is kept forever in read/<id>.pdf.
	gone?: boolean; // The audio was deleted after RETENTION_DAYS. Only the text is left (🍖 MEAT).
	aired?: string; // When the audio was last made, if it was made again. The feed uses it for the date.
	transcript?: boolean; // A timed transcript is in audio/<id>.vtt. It is deleted with the audio.
	attempt?: number; // The queue try that is running, or that ran last.
	retryAt?: string; // When the queue tries again, after a failed try.
	run?: string; // The current try. Its chunks are in chunks/<id>/<run>/.
	chunks?: number; // How many chunks the current try speaks.
	progress?: { done: number; last: number }; // Status page only, never saved: chunks done, and the time of the last one.
};

/** The copy of an item in customMetadata, for listItems(). customMetadata is limited to 2 KB in total (bytes, with the key). */
export function itemMeta(item: Item): string {
	const meta: Item = { ...item, progress: undefined };
	meta.title = meta.title?.slice(0, 300);
	meta.excerpt = meta.excerpt?.slice(0, 600);
	meta.byline = meta.byline?.slice(0, 120);
	meta.error = meta.error?.slice(0, 300);
	meta.url = meta.url.slice(0, 500);
	const size = () => new TextEncoder().encode(JSON.stringify(meta)).length;
	// Long text in other languages (2 or more bytes for each character) can still be too big. Make it smaller, least useful first.
	const cuts: (() => void)[] = [
		() => (meta.excerpt = meta.excerpt?.slice(0, 200)),
		() => (meta.image = undefined),
		() => (meta.excerpt = undefined),
		() => (meta.error = meta.error?.slice(0, 100)),
		() => (meta.title = meta.title?.slice(0, 100)),
		() => (meta.byline = meta.byline?.slice(0, 40)),
	];
	for (const cut of cuts) {
		if (size() <= 2000) break;
		cut();
	}
	return JSON.stringify(meta);
}

