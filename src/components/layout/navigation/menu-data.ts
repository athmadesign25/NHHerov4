export const DESKTOP_NAV_ITEMS = [
  { id: "find-a-doctor", label: "Find a Doctor", href: "/search/doctors?design=d21" },
  { id: "hospitals", label: "Hospitals & Clinics", href: "/hospitals" },
  { id: "specialities", label: "Services", href: "/specialities" },
  { id: "health-library", label: "Health Library", href: "/articles" },
  { id: "about-us", label: "About Us", href: "https://www.narayanahealth.org/about-us" },
] as const;

export const OTHER_MENU_GROUPS = {
  "health-library": [{ label: "Health Library", links: [
    { label: "Health Articles", href: "/articles" },
    { label: "Patient Stories", href: "/#patient-stories" },
  ] }],
  "about-us": [{ label: "About Us", links: [
    { label: "About Narayana Health", href: "https://www.narayanahealth.org/about-us" },
    { label: "Our Leadership", href: "https://www.narayanahealth.org/leadership" },
    { label: "Contact Us", href: "https://www.narayanahealth.org/contact-us" },
  ] }],
};
