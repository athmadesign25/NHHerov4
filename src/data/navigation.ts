import { buildSearchUrl } from "@/features/search/searchTabs";

export const footerLinks = {
  "Patient Care": [
    { label: "Book Appointment", href: buildSearchUrl() },
    { label: "Find a Doctor", href: buildSearchUrl() },
    { label: "Our Specialities", href: "/specialities" },
    { label: "Hospitals & Clinics", href: "/hospitals-clinics" },
    { label: "Our Hospitals", href: "/hospitals" },
    { label: "Our Clinics", href: "/clinics" },
    { label: "Health Packages", href: "/health-checkups" },
  ],
  "About": [
    { label: "About Narayana Health", href: "/about-us" },
    { label: "Leadership", href: "/leadership" },
    { label: "News & Articles", href: "/news-media" },
    { label: "Stakeholder Relations", href: "/stakeholder-relations" },
    { label: "CSR Initiatives", href: "/csr" },
    { label: "Careers", href: "https://jobs.narayanahealth.org/" },
    { label: "Contact us", href: "/contact-us" },
  ],
  "Resources": [
    { label: "Health Blog & Articles", href: "/articles" },
    { label: "Treatments & Procedures", href: "/treatments" },
    { label: "Symptoms Guide", href: "/symptoms" },
    { label: "Diseases & Conditions", href: "/diseases" },
    { label: "Diagnostics & Lab Tests", href: "/diagnostics" },
    { label: "Academics", href: "/academics" },
    { label: "Clinical Research", href: "/clinical-research" },
  ],
};
