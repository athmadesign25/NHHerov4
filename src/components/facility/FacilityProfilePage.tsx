import { facilityGallery } from "@/app/news-media/media";
import { MapPin } from "lucide-react";
import type { DirectoryFacility } from "@/app/hospitals-clinics/facilities";
import AboutHonoursSection from "@/components/about/AboutHonoursSection";
import BlogCtaBanner from "@/components/blog/BlogCtaBanner";
import AdvanceTechnology from "@/components/sections/advance-technology/AdvanceTechnology";
import ClinicalFloatingSideActions from "@/components/ui/ClinicalFloatingSideActions";
import DetailStickyBreadcrumb from "@/components/ui/DetailStickyBreadcrumb";
import FeaturedDoctorsSection from "@/components/ui/FeaturedDoctorsSection";
import SpecialityFAQ from "@/components/ui/SpecialityFAQ";
import facilityDirectory from "@/data/health-checkups/facilities-directory.json";
import catalogue from "@/data/health-checkups/items.json";
import { resolveHealthPackageImage } from "@/features/health-checkups/packageImage";
import FacilityCanvas from "./FacilityCanvas";
import { getFacilityFeaturedDoctors } from "./facilityFeaturedDoctors";
import FacilityHeading from "./FacilityHeading";
import FacilityOverview from "./FacilityOverview";
import FacilityPackages from "./FacilityPackages";
import FacilityServices from "./FacilityServices";
import FacilityMedia from "./FacilityMedia";
import { facilityServices } from "./serviceDirectory";
import type { FacilityProfile } from "./profileTypes";
import styles from "./FacilityProfile.module.css";

export default function FacilityProfilePage({ unit, profile }: { unit: DirectoryFacility; profile: FacilityProfile }) {
  const booking = `/book-an-appointment?${new URLSearchParams({ hospitals: unit.name, location: unit.city })}`;
  const gallery = profile.gallery.length ? profile.gallery : [unit.image];
  const heroPhotos = profile.heroImage
    ? [profile.heroImage, ...(profile.heroAlternates ?? gallery.slice(1))]
    : gallery;
  const address = profile.address || unit.address;
  const directions = profile.directions || `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(unit.name + ", " + address)}`;
  const { stories } = facilityGallery(unit);
  const unitCode = facilityDirectory.facilities.find(f => f.cmsId === unit.id)?.unitCode;
  const available = catalogue.filter(item => item.kind === "package" && item.unitCode === unitCode);
  const packages = (
    available.length
      ? available.slice(0, 3).map(item => ({
          title: item.name,
          image: resolveHealthPackageImage(item.name, item.image || profile.packages[0]?.image || unit.image),
          description: item.description || item.inclusions.slice(0, 3).join(", ") || "Contact the centre for inclusions and preparation instructions.",
          code: item.code || item.id,
          detailUrl: item.sourceUrl,
        }))
      : profile.packages.map(pkg => ({
          ...pkg,
          image: resolveHealthPackageImage(pkg.title, pkg.image || unit.image),
        }))
  );
  const faqs = profile.faqs.length ? profile.faqs : [
    { q: "How do I find a doctor here?", a: `Choose Find a doctor to see the booking directory for ${unit.name}.` },
    { q: "Where is the facility located?", a: address },
  ];
  const title = unit.type === "clinic" ? "clinic" : "hospital";
  const featuredDoctors = getFacilityFeaturedDoctors(unit);
  const siblingPages = [
    { label: `About the ${title}`, href: "#overview", description: `${unit.city} campus overview` },
    ...(featuredDoctors.length > 0 ? [{ label: "Featured Doctors", href: "#featured-doctors", description: "Senior consulting specialists" }] : []),
    ...(unit.specialities.length > 0 ? [{ label: "Services we offer", href: "#services", description: "Clinical departments" }] : []),
    ...(profile.technologies.length > 0 ? [{ label: "Advanced technology", href: "#technology", description: "Equipment & diagnostics" }] : []),
    ...(profile.awards.length > 0 ? [{ label: "Accreditation", href: "#honours", description: "Quality standards" }] : []),
    ...(packages.length > 0 ? [{ label: "Health packages", href: "#packages", description: "Preventive checkups" }] : []),
    ...(stories.length > 0 ? [{ label: "Media gallery", href: "#media-gallery", description: "News & stories" }] : []),
    { label: "Location & directions", href: "#location", description: unit.place },
    { label: "FAQs", href: "#faq", description: "Common questions" },
    { label: "All Hospitals & Clinics", href: "/hospitals-clinics", description: "Browse the NH network" },
  ];
  return <FacilityCanvas hero={{
    name: unit.name, city: unit.city,
    gallery: heroPhotos, booking, stats: profile.stats,
    subtitle: unit.id === 23 ? "Specialist consultations, diagnostics and critical care in Lalpur, Raipur." : unit.place,
  }}>
    {unit.specialities.length > 0 ? <div id="facility-breadcrumb-start" aria-hidden="true" /> : <DetailStickyBreadcrumb
      currentTitle={unit.name}
      parentLabel="Hospitals & Clinics"
      parentHref="/hospitals-clinics"
      siblingPages={siblingPages}
      showCurrentTitleSwitcher
      motionKey={`facility-sticky-breadcrumb-${unit.id}`}
    />}
    <div className={styles.mainContentFlow} data-nav-theme="light">
      <FacilityOverview kind={title} name={unit.name} overview={profile.overview} gallery={profile.heroAlternates?.length ? heroPhotos : gallery} booking={booking}
        contact={{ phone: profile.phone, email: profile.email, tour: profile.tour, address, directions }} />
      <FeaturedDoctorsSection
        doctors={featuredDoctors}
        dependencyKey={`${unit.id}-${unit.name}`}
        titleColor="var(--facility-ink, var(--color-text))"
      />
      {unit.specialities.length > 0 && (
        <FacilityServices
          cards={facilityServices(unit.specialities, booking)}
          unitName={unit.name}
          siblingPages={siblingPages}
        />
      )}
      {profile.technologies.length > 0 && <section id="technology" className={`${styles.container} ${styles.section}`}>
        <FacilityHeading centered>Advanced technology</FacilityHeading><AdvanceTechnology technologies={profile.technologies} contained />
      </section>}
      {profile.awards.length > 0 && <div className={styles.honours}><AboutHonoursSection heading="Accreditation" centeredHeading items={profile.awards.map((award, i) => ({
        ...award, id: `facility-${unit.id}-award-${i}`, unitLocation: unit.name,
      }))} /></div>}
      {packages.length > 0 && <FacilityPackages packages={packages} phone={profile.phone} name={unit.name} />}
      {stories.length > 0 && <FacilityMedia items={stories} />}
      <section id="location" className={`${styles.container} ${styles.section}`}>
        <FacilityHeading centered>{unit.type === "clinic" ? "Clinic location" : "Hospital location"}</FacilityHeading>
        <div className={styles.locationRow}><p>{address}</p><a className={styles.secondaryButton} href={directions} target="_blank" rel="noreferrer"><MapPin size={16} /> Get directions</a></div>
        {profile.map && <iframe className={styles.map} title={`Google Map of ${unit.name}`} src={profile.map} loading="lazy" allowFullScreen referrerPolicy="no-referrer-when-downgrade" />}
      </section>
      <section id="faq" className={`${styles.container} ${styles.section}`}>
        <FacilityHeading centered>Frequently asked questions</FacilityHeading><SpecialityFAQ faqs={faqs} theme="light" fluid />
      </section>
      <BlogCtaBanner title="Connect with a Narayana Health Specialist Today" eyebrow={null} phoneMobileLabel="Call 24×7"
        subtitle="Find a doctor, explore health checkups or speak with the Narayana Health care team."
        primaryBtn={{ href: booking, text: "Book Doctor Appointment" }} secondaryBtn={{ href: packages.length ? "#packages" : "/health-packages", text: "Explore Health Packages" }} />
    </div>
    <ClinicalFloatingSideActions consultHref={booking} conditionTitle={unit.name} />
  </FacilityCanvas>;
}
