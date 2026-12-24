import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CsrPhotoGalleryView from "@/components/csr/CsrPhotoGalleryView";
import { CSR_ACTIVITY_ALBUMS, getCsrActivityBySlug } from "@/data/csrData";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return CSR_ACTIVITY_ALBUMS.map((album) => ({ slug: album.id }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const album = getCsrActivityBySlug(slug);
  if (!album) {
    return { title: "CSR Field Photo Gallery | Narayana Health" };
  }
  return {
    title: `${album.title} | CSR Photo Gallery | Narayana Health`,
    description: album.summary,
  };
}

export default async function CsrActivityDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const album = getCsrActivityBySlug(slug);
  if (!album) {
    notFound();
  }

  const sameCategory = CSR_ACTIVITY_ALBUMS.filter(
    (entry) => entry.id !== album.id && entry.programId === album.programId,
  );
  const otherCategories = CSR_ACTIVITY_ALBUMS.filter(
    (entry) => entry.id !== album.id && entry.programId !== album.programId,
  ).slice(0, 4);
  const otherAlbums = [...sameCategory, ...otherCategories];

  return <CsrPhotoGalleryView album={album} otherAlbums={otherAlbums} />;
}
