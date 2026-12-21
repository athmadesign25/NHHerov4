import { notFound } from "next/navigation";
import type { Metadata } from "next";
import editions from "../editions.json";
import NewsletterReader from "../NewsletterReader";

type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() { return editions.map(({ slug }) => ({ slug })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const edition = editions.find(item => item.slug === slug);
  return { title: edition ? `${edition.title} | Narayana Health` : "Newsletter", description: "Quarterly updates from the Narayana Health City Emergency Department." };
}
export default async function NewsletterPage({ params }: Props) {
  const { slug } = await params;
  const edition = editions.find(item => item.slug === slug);
  if (!edition) notFound();
  const relatedEditions = editions.filter(item => item.slug !== slug)
    .map(({ slug, title, image }) => ({ slug, title, image }));
  return <NewsletterReader key={slug} edition={edition} relatedEditions={relatedEditions} />;
}
