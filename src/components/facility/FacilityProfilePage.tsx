import { youtubeId } from "@/features/search/doctorProfilePresentation";
import { ARTICLES_DIRECTORY_DATA } from "@/data/articlesDirectoryData";
import { MapPin } from "lucide-react";
import type { DirectoryFacility } from "@/app/hospitals-clinics/facilities";
import AboutHonoursSection from "@/components/about/AboutHonoursSection";
import BlogCtaBanner from "@/features/hospital-directory/components/blog/BlogCtaBanner";
import AdvanceTechnology from "@/components/sections/advance-technology/AdvanceTechnology";
import ClinicalFloatingSideActions from "@/features/hospital-directory/components/ui/ClinicalFloatingSideActions";
import SpecialityFAQ from "@/features/hospital-directory/components/ui/SpecialityFAQ";
import facilityDirectory from "@/data/health-checkups/facilities-directory.json";
import catalogue from "@/data/health-checkups/items.json";
import FacilityCanvas from "./FacilityCanvas";
import FacilityHeading from "./FacilityHeading";
import FacilityOverview from "./FacilityOverview";
import FacilityPackages from "./FacilityPackages";
import FacilityServices from "./FacilityServices";
import FacilityMedia from "./FacilityMedia";
import { facilityServices } from "./serviceDirectory";
import type { FacilityProfile, FacilityPublication } from "./profileTypes";
import styles from "./FacilityProfile.module.css";

function withVideoId(item: FacilityPublication) { return { ...item, videoId: youtubeId(item.href) }; }

export default function FacilityProfilePage({ unit, profile }: { unit: DirectoryFacility; profile: FacilityProfile }) {
  const booking = `/book-an-appointment?${new URLSearchParams({ hospitals: unit.name, location: unit.city })}`;
  const gallery = profile.gallery.length ? profile.gallery : [unit.image];
  const address = profile.address || unit.address;
  const directions = profile.directions || `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(unit.name + ", " + address)}`;
  const publications = [...new Map([...profile.news, ...profile.stories, ...(profile.activities || [])]
    .map(item => [item.href, item])).values()];
  const related = ARTICLES_DIRECTORY_DATA.find(article => article.slug === profile.relatedArticleSlug);
  if (related) publications.push({
    kind: "Health library article", title: related.title, href: `/blog/${related.slug}`,
    image: related.image, date: related.publishedDate,
  });
  const unitCode = facilityDirectory.facilities.find(f => f.cmsId === unit.id)?.unitCode;
  const available = catalogue.filter(item => item.kind === "package" && item.unitCode === unitCode);
  const packages = available.length ? available.slice(0, 3).map(item => ({
    title: item.name, image: item.image || profile.packages[0]?.image || unit.image,
    description: item.description || item.inclusions.slice(0, 3).join(", ") || "Contact the centre for inclusions and preparation instructions.",
    code: item.code || item.id, detailUrl: item.sourceUrl,
  })) : profile.packages;
  const faqs = profile.faqs.length ? profile.faqs : [
    { q: "How do I find a doctor here?", a: `Choose Find a doctor to see the booking directory for ${unit.name}.` },
    { q: "Where is the facility located?", a: address },
  ];
  const title = unit.type === "clinic" ? "clinic" : "hospital";
  return <FacilityCanvas hero={{
    name: unit.name, city: unit.city, gallery, booking, stats: profile.stats,
    subtitle: unit.id === 23 ? "Specialist consultations, diagnostics and critical care in Lalpur, Raipur." : unit.place,
  }}>
    <FacilityOverview kind={title} name={unit.name} overview={profile.overview} gallery={gallery} booking={booking}
      contact={{ phone: profile.phone, email: profile.email, tour: profile.tour, address, directions }} />
    {unit.specialities.length > 0 && <FacilityServices cards={facilityServices(unit.specialities, booking)} />}
    {profile.technologies.length > 0 && <section id="technology" className={styles.section}>
      <div className={`${styles.container} ${styles.techHeader}`}>
        <FacilityHeading centered>Advanced technology</FacilityHeading>
        <p>{`Advanced equipment and clinical technology available at ${unit.name}.`}</p>
      </div>
      <div className={styles.techBody}><AdvanceTechnology technologies={profile.technologies} mobileCarousel /></div>
    </section>}
    {profile.awards.length > 0 && <div className={styles.honours}><AboutHonoursSection heading="Accreditation" items={profile.awards.map((award, i) => ({
      ...award, id: `facility-${unit.id}-award-${i}`, unitLocation: unit.name,
    }))} /></div>}
    {packages.length > 0 && <FacilityPackages packages={packages} phone={profile.phone} name={unit.name} />}
    {publications.length > 0 && <FacilityMedia items={publications.map(withVideoId)} kind={title} />}
    <section id="location" className={`${styles.section} ${styles.locationSection}`}>
      <FacilityHeading centered>{unit.type === "clinic" ? "Clinic location" : "Hospital location"}</FacilityHeading>
      <div className={styles.locationRow}><p>{address}</p><a className={styles.outlineButton} href={directions} target="_blank" rel="noreferrer"><MapPin size={16} /> Get directions</a></div>
      {profile.map && <iframe className={styles.map} title={`Google Map of ${unit.name}`} src={profile.map} loading="lazy" allowFullScreen referrerPolicy="no-referrer-when-downgrade" />}
    </section>
    <section id="faq" className={`${styles.section} ${styles.faqSection}`}>
      <div className={`${styles.container} ${styles.techHeader}`}>
        <FacilityHeading centered>FAQs</FacilityHeading>
        <p>{`Find answers to common questions about ${unit.name}, its services and the patient care process.`}</p>
      </div>
      <SpecialityFAQ faqs={faqs} theme="light" />
    </section>
    <BlogCtaBanner title="Connect with a Narayana Health Specialist Today" eyebrow={null} phoneMobileLabel="Call 24×7"
      subtitle="Find a doctor, explore health checkups or speak with the Narayana Health care team."
      primaryBtn={{ href: booking, text: "Book Doctor Appointment" }} secondaryBtn={{ href: packages.length ? "#packages" : "/health-packages", text: "Explore Health Packages" }} />
    <ClinicalFloatingSideActions consultHref={booking} conditionTitle={unit.name} />
  </FacilityCanvas>;
}
