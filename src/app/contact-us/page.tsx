import type { Metadata } from "next";
import { Mail } from "lucide-react";
import BlogCtaBanner from "@/components/blog/BlogCtaBanner";
import ListingHeroSection from "@/components/ui/ListingHeroSection";
import DetailStickyBreadcrumb from "@/components/ui/DetailStickyBreadcrumb";
import ContactEnquiry from "./ContactEnquiry";
import LocationFilters from "./LocationFilters";
import styles from "./Contact.module.css";
import CallIcon from "@/components/ui/icons/CallIcon";

export const metadata: Metadata = {
  title: "Contact Us | Narayana Health",
  description: "Contact Narayana Health by phone or email, or prepare an enquiry for our hospital team.",
};

const email = "info.msmc@narayanahealth.org";

const introduction = "If you have a question, need medical support, or want to connect with one of our hospitals, we’re here. Reach out anytime.";

function ContactLinks() {
  return (
    <>
      <a href="tel:18003090309"><CallIcon aria-hidden="true" /><span>1800 309 0309</span></a>
      <a href={`mailto:${email}`}><Mail aria-hidden="true" /><span>{email}</span></a>
    </>
  );
}

export default function ContactPage() {
  return (
    <>
      <ContactEnquiry recipient={email}>
        <ListingHeroSection
          id="contact-hero"
          breadcrumbs={[{ label: "Home", href: "/" }, { label: "Contact Us" }]}
          title="Contact Us"
          subtext={introduction}
          backgroundImage="/images/contact/contact-coordinator.webp"
          mobileBackgroundImage="/images/contact/contact-coordinator-mobile.webp"
          imageAlt="Patient support coordinator wearing a headset at a hospital reception desk"
          rightFocal
          fullFoldBelowId="contact-enquiry"
        >
          <div className={styles.heroContacts}><ContactLinks /></div>
        </ListingHeroSection>
        <DetailStickyBreadcrumb currentTitle="Contact Us" parentLabel="" />
      </ContactEnquiry>
      <section id="our-location" className={styles.locationSection} aria-labelledby="our-location-heading" data-nav-theme="light">
        <div className={styles.locationInner}><LocationFilters email={email} /></div>
      </section>
      <BlogCtaBanner
        bg="white"
        noPaddingTop
        title="Looking for Expert Medical Care?"
        subtitle="Your health matters. That’s why we make finding and booking the right doctor easy."
        primaryBtn={{ href: "/book-an-appointment", text: "Find a Specialist" }}
        secondaryBtn={{ href: "tel:18003090309", text: "Call 1800 309 0309" }}
      />
    </>
  );
}
