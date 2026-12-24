import type { Metadata } from "next";
import CsrPhotoGalleryView from "@/components/csr/CsrPhotoGalleryView";
import { CSR_ACTIVITY_ALBUMS } from "@/data/csrData";

export const metadata: Metadata = {
  title: "CSR Field Photo Gallery | Narayana Health",
  description:
    "Browse field photography and impact stories from Narayana Health Foundation's rural health camps, paediatric cardiac drives, mobile oncology screenings, and community radio programmes.",
};

export default function CsrActivitiesGalleryPage() {
  return <CsrPhotoGalleryView albums={CSR_ACTIVITY_ALBUMS} />;
}
