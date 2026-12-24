import { redirect } from "next/navigation";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default async function LegacyNewsEventPhotoRedirectPage({ params }: PageProps) {
  const { slug } = await params;
  redirect(`/news-media/${slug}`);
}
