import { buildSearchUrl } from "@/features/search/searchTabs";

export const footerLinks = {
  "Patient Care": [
    { label: "Book Appointment", href: buildSearchUrl() },
    { label: "Find a Doctor", href: buildSearchUrl() },
    { label: "Our Specialities", href: "/specialities" },
    { label: "Our Hospitals", href: "/hospitals-clinics" },
    { label: "Health Packages", href: "/health-checkups" },
