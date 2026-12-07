interface PostMetadata {
	id: string;
	title: string;
	description: string;
	published: number;
	category: string;
	password: boolean;
}

const metadata = new Map<string, PostMetadata[]>();
const pending = new Map<string, Promise<PostMetadata[]>>();

export function getCachedPostMetadata(url: string): PostMetadata[] | undefined {
	return metadata.get(url);
}

export function loadPostMetadata(url: string): Promise<PostMetadata[]> {
	const cached = metadata.get(url);
	if (cached) return Promise.resolve(cached);

	const request = pending.get(url);
	if (request) return request;

	const next = fetch(url)
		.then(async (response) => {
			if (!response.ok) throw new Error(`Post metadata request failed (${response.status})`);
			const posts: PostMetadata[] = await response.json();
			metadata.set(url, posts);
			return posts;
		})
		.finally(() => pending.delete(url));
	pending.set(url, next);
	return next;
}
