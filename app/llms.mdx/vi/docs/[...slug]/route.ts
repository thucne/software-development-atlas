import { getLLMText } from '@/lib/get-llm-text';
import { fromMarkdownParams, toMarkdownParams } from '@/lib/markdown-export';
import { source } from '@/lib/source';
import { notFound } from 'next/navigation';

export const revalidate = false;
export const dynamicParams = false;

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string[] }> },
) {
  const { slug } = await context.params;
  const pageSlugs = fromMarkdownParams(slug);
  const page = pageSlugs ? source.getPage(pageSlugs, 'vi') : undefined;
  if (!page) notFound();

  return new Response(await getLLMText(page), {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
    },
  });
}

export function generateStaticParams() {
  return source.getPages('vi').map((page) => toMarkdownParams(page.slugs));
}
