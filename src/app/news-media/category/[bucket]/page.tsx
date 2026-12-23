import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BlogCtaBanner from "@/components/blog/BlogCtaBanner";
import ClinicalFloatingSideActions from "@/components/ui/ClinicalFloatingSideActions";
import { newsroom } from "../../media";
import { getSopBucketBySlug, resolveSopBucket, SOP_BUCKETS } from "../../sopBuckets";
import NewsBucketDirectory from "./NewsBucketDirectory";

export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return SOP_BUCKETS.map((bucket) => ({ bucket: bucket.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ bucket: string }>;
}): Promise<Metadata> {
  const { bucket: slug } = await params;
  const bucket = getSopBucketBySlug(slug);
  if (!bucket) return { title: "Media and News | Narayana Health" };
  return {
    title: `${bucket.label} · Media and News | Narayana Health`,
    description: bucket.description,
  };
}

export default async function NewsBucketPage({
  params,
}: {
  params: Promise<{ bucket: string }>;
}) {
  const { bucket: slug } = await params;
  const bucket = getSopBucketBySlug(slug);
  if (!bucket) notFound();

  const { library } = newsroom(new Date());
  const bucketEntries = library.filter(
    ({ story }) => resolveSopBucket(story) === bucket.slug
  );

  return (
    <>
      <NewsBucketDirectory bucket={bucket} entries={bucketEntries} />
      <BlogCtaBanner
        bg="transparent"
        title="Need care or a specialist opinion?"
        subtitle="Connect with Narayana Health doctors across our national network of hospitals and clinics."
        primaryBtn={{ href: "/book-an-appointment", text: "Book an Appointment" }}
        secondaryBtn={{ href: "/doctors", text: "Find a Doctor" }}
      />
      <ClinicalFloatingSideActions conditionTitle={bucket.label} />
    </>
  );
}
