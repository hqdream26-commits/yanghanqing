import type { APIRoute, GetStaticPaths } from "astro";
import sharp from "sharp";
import { siteConfig } from "@/config";
import { getSortedProjects } from "@/utils/content-utils";
import { getProjectThumbnailSource } from "@/utils/projects-utils";
import { removeFileExtension } from "@/utils/url-utils";

export const prerender = true;

export const getStaticPaths: GetStaticPaths = async () => {
	if (!siteConfig.pages.projects) return [];

	const projects = await getSortedProjects();
	return projects.flatMap(({ id, data }) => {
		const source = getProjectThumbnailSource(data.image);
		return source
			? [{ params: { slug: removeFileExtension(id) }, props: { source } }]
			: [];
	});
};

export const GET: APIRoute<{ source: string }> = async ({ props }) => {
	const cover = await sharp(props.source)
		.autoOrient()
		.resize({ width: 1200, height: 800, fit: "inside", withoutEnlargement: true })
		.webp({ quality: 88 })
		.toBuffer();

	return new Response(new Uint8Array(cover), {
		headers: { "Content-Type": "image/webp" },
	});
};
