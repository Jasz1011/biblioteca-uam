import { permanentRedirect } from "next/navigation";

export default async function ThesisDetailRedirectPage({
  params
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  permanentRedirect(`/bibliouam/${encodeURIComponent(slug)}`);
}
