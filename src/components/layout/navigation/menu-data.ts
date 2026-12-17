export const DESKTOP_NAV_ITEMS = [
  { id: "find-a-doctor", label: "Find a Doctor", href: "/search/doctors?design=d21" },
  { id: "hospitals", label: "Hospitals & Clinics", href: "/hospitals-clinics" },
  { id: "specialities", label: "Services", href: "/specialities" },
  { id: "health-library", label: "Health Library", href: "/health-library" },
  { id: "about-us", label: "About Us", href: "/about-us" },
] as const;

export const OTHER_MENU_GROUPS = {
  "health-library": [{ label: "Health Library", links: [
    { label: "Health Articles", href: "/articles" },
    { label: "Journals", href: "/insights/journals" },
    { label: "Case Studies", href: "/insights/case-studies" },
    { label: "Patient Stories", href: "/insights/patient-stories" },
    { label: "Health Videos", href: "/health-library/videos" },
  ] }],
  "about-us": [{ label: "About Us", links: [
    { label: "About Narayana Health", href: "/about-us" },
    { label: "Our Leadership", href: "/leadership" },
    { label: "Contact Us", href: "/contact-us" },
  ] }],
};
