import type { ButtonHTMLAttributes, ReactNode } from "react";
import Image from "next/image";
import {
  ArrowRight, ArrowUpRight, CalendarDays, ChevronDown, ChevronRight, FileCheck2,
  HeartPulse, MapPin, Mic, Paperclip, Phone, Play, Search, Share2, SlidersHorizontal,
  Stethoscope, TriangleAlert, VolumeX, X,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import SectionLink from "@/components/ui/SectionLink";
import ActionLabel from "@/components/ui/ActionLabel";
import RailScrollButton from "@/components/ui/RailScrollButton";
import section from "@/components/ui/SectionButton.module.css";
import hero from "@/components/ui/DetailHeroLink.module.css";
import listingHero from "@/components/ui/ListingHeroSection.module.css";
import photoCard from "@/components/ui/LibraryPhotoCard.module.css";
import hospital from "@/components/ui/HospitalCarousel.module.css";
import directions from "@/components/ui/DirectionsPill.module.css";
import nav from "@/components/layout/Navbar.module.css";
import menu from "@/components/layout/navigation/MenuAction.module.css";
import account from "@/components/layout/AccountMenu.module.css";
import fab from "@/components/ui/ClinicalFloatingSideActions.module.css";
import island from "@/components/search/NHSearchExperience/NHSearchExperience.module.css";
import stories from "@/components/sections/patient-stories/PatientStories.module.css";
import emergency from "@/app/emergency/EmergencyPage.module.css";
import careers from "@/app/careers/Careers.module.css";
import article from "@/app/articles/ArticlesLibrary.module.css";
import doctorChip from "@/app/search/doctors/DoctorControlChip.module.css";
import applied from "@/app/search/doctors/AppliedFilterChip.module.css";
import dateCard from "@/app/search/designs/d20/DoctorCard.module.css";
import close from "@/components/ui/SheetCloseButton.module.css";
import video from "@/components/ui/DoctorOverviewCarousel.module.css";
import share from "@/components/ui/ShareWidget.module.css";
import auth from "@/features/auth/NavbarLoginModal.module.css";
import booking from "@/features/booking/shared/BookingDockSurface.module.css";
import outcome from "@/features/booking/shared/BookingOutcomeActions.module.css";
import { DisclosureExample, FilterExample, RailExample, SegmentedExample } from "./ControlExamples";
import styles from "./ButtonAudit.module.css";

type Surface = "light" | "dark" | "media";
interface Example {
  name: string;
  source: string;
  control: ReactNode;
  surface?: Surface;
}
interface Group {
  id: string;
  title: string;
  scope: string;
  pages: [label: string, href: string][];
  examples: Example[];
}

function example(name: string, source: string, control: ReactNode, surface?: Surface): Example {
  return { name, source, control, surface };
}

function control(
  className: string,
  label: ReactNode,
  props?: ButtonHTMLAttributes<HTMLButtonElement>,
) {
  return <button type="button" className={className} {...props}>{label}</button>;
}

function iconControl(className: string, label: string, icon: ReactNode) {
  return control(`${className} ${styles.staticControl}`, icon, { "aria-label": label });
}

function rightAction(label: ReactNode, icon: ReactNode, variant?: string) {
  return control(fab.floatingBoxItem, <>
    <span className={`${fab.boxIconWrap} ${variant ?? ""}`}>{icon}</span>
    <span className={fab.boxLabel}>{label}</span>
  </>);
}

function islandAction(label: string, icon: string) {
  return control(
    `${island.morphingActionBtn} ${island.labeledDockAction} ${island.morphingActionBtnDocked} ${island.dockBtnDark} ${styles.islandButton}`,
    <>
      <span className={island.morphingActionIcon}>
        <Image src={`/navigation/island/${icon}.svg`} alt="" width={18} height={18} className={island.dockActionIcon} />
      </span>
      <span className={island.dockedBtnText}>{label}</span>
    </>,
  );
}

const listingVariants = [
  ["Blue filled hero", "Book Appointment", listingHero.ctaBtnPrimary],
  ["Red emergency hero", "Call emergency", listingHero.ctaBtnEmergency],
  ["White outlined hero", "Find a specialist", listingHero.ctaBtnOutline],
  ["Glass secondary hero", "Explore expertise", listingHero.ctaBtnSecondary],
  ["Underlined hero", "See details", listingHero.ctaBtnGhost],
];

export const buttonGroups: Group[] = [
  {
    id: "core",
    title: "Core buttons",
    scope: "Compare the shared pill buttons with the squarer section CTAs. A common base can carry the size, focus, and disabled rules for both.",
    pages: [["Design system lab", "/ds-lab"], ["Careers", "/careers"], ["Landing page", "/"]],
    examples: [
      example("Primary · three sizes", "Button · primary / sm, md, lg", <div className={styles.controls}>
        <Button size="sm">Small</Button><Button size="md">Medium</Button><Button size="lg">Large</Button>
      </div>),
      example("Secondary fill", "Button · secondary", <Button variant="secondary">Learn more</Button>),
      example("Blue outline", "Button · outline", <Button variant="outline">View profile</Button>),
      example("Ghost", "Button · ghost", <Button variant="ghost">Cancel</Button>),
      example("Emergency fill", "Button · emergency", <Button variant="emergency"><TriangleAlert aria-hidden="true" /> Emergency</Button>),
      example("Disabled", "Button · disabled", <Button disabled>Continue</Button>),
      example("Full width", "Button · fullWidth", <Button fullWidth>Continue</Button>),
      example("Light outlined section CTA", "SectionButton · button", control(section.button, "Explore packages")),
      example("Dark outlined section CTA", "SectionButton · dark", control(section.dark, "View More Stories"), "dark"),
      example("Emergency call CTA", "SectionButton · emergency", control(section.emergency, <><Phone aria-hidden="true" /> Call us</>)),
    ],
  },
  {
    id: "text-nav",
    title: "Text links and navigation",
    scope: "Use SectionLink for section actions. Share the tracked label underline with nav and footer links while keeping their hit areas and disclosure behavior.",
    pages: [["Emergency", "/emergency"], ["News and media", "/news-media"], ["Nav and footer", "/#main-content"]],
    examples: [
      example("Section link on light", "SectionLink · light", <SectionLink>Explore our expertise</SectionLink>),
      example("Section link on dark", "SectionLink · dark", <SectionLink surface="dark">View all stories</SectionLink>, "dark"),
      example("Section link on media", "SectionLink · media", <SectionLink surface="media">Find doctors</SectionLink>, "media"),
      example("Underline only", "ActionLabel · booking / footer pattern", control(styles.textAction, <ActionLabel>Read more</ActionLabel>)),
      example("Mega menu action", "MenuAction · action + label", control(menu.action, <span className={menu.label}>View all doctors</span>)),
      example("Desktop support", "Navbar · desktopCallUs", control(nav.desktopCallUs, <><Phone aria-hidden="true" />080 6750 6836</>)),
      example("Desktop emergency", "Navbar · emergencyBtnSolid", control(`${nav.emergencyBtn} ${nav.emergencyBtnSolid}`, <><TriangleAlert aria-hidden="true" />24/7 Emergency</>)),
      example("Desktop login", "Navbar · desktopLogin", control(nav.desktopLogin, "Login")),
      example("Mobile contact shortcuts", "Navbar · mobileCallUs / mobileEmergency", <div className={styles.controls}>
        {iconControl(`${nav.desktopCallUs} ${nav.mobileCallUs}`, "Call support", <Phone aria-hidden="true" />)}
        {control(nav.mobileEmergency, <><TriangleAlert aria-hidden="true" />Emergency</>)}
      </div>),
      example("Mobile menu trigger", "Navbar · appleHamburgerBtn", iconControl(nav.appleHamburgerBtn, "Open menu", <>
        <span className={`${nav.hamburgerLine} ${nav.lineTop}`} />
        <span className={`${nav.hamburgerLine} ${nav.lineBottom}`} />
      </>), "dark"),
      example("Signed-in account trigger", "AccountMenu · trigger", control(account.trigger, <>My account <ChevronDown aria-hidden="true" /></>), "dark"),
    ],
  },
  {
    id: "hero-cards",
    title: "Hero and card actions",
    scope: "Share the filled and outlined primitives. Keep white for a single action over a scrim, and use a text action where a card has a secondary route.",
    pages: [["Speciality detail", "/specialities/orthopaedics"], ["Symptom cards", "/symptoms"], ["Health articles", "/articles"], ["Hospitals", "/hospitals-clinics"]],
    examples: [
      example("White filled detail hero", "DetailHeroLink · heroButton", control(hero.heroButton, <>Find a specialist <ArrowRight aria-hidden="true" /></>), "media"),
      ...listingVariants.map(([name, label, className]) =>
        example(name, "ListingHeroSection · CTA variants", control(`${listingHero.ctaBtn} ${className}`, <>{label}<ChevronRight className={listingHero.ctaIcon} aria-hidden="true" /></>), "media")),
      example("White single card action", "LibraryPhotoCard · primary", control(photoCard.primary, "Read more"), "media"),
      example("Pair on a scrim", "LibraryPhotoCard · primary + SectionLink", <div className={styles.controls}>
        <SectionLink surface="media" className={photoCard.sectionAction}>Find doctors</SectionLink>{control(photoCard.primary, "Read more")}
      </div>, "media"),
      example("Glass card secondary", "LibraryPhotoCard · secondary", control(photoCard.secondary, <><Phone aria-hidden="true" /> Call</>), "media"),
      example("Hospital card primary", "HospitalCarousel · bookBtn", control(hospital.bookBtn, "Book Appointment"), "media"),
      example("Hospital card call", "HospitalCarousel · callBtn", iconControl(hospital.callBtn, "Call hospital", <Phone aria-hidden="true" />), "media"),
      example("Emergency hospital booking", "EmergencyPage · primaryButton", control(emergency.primaryButton, "Book Appointment"), "media"),
      example("Emergency hospital call", "EmergencyPage · glassIcon", iconControl(emergency.glassIcon, "Call emergency hospital", <Phone aria-hidden="true" />), "media"),
      example("Career card pair", "Careers · cardPrimaryBtn / cardSecondaryBtn", <div className={styles.controls}>
        {control(careers.cardPrimaryBtn, "Apply now")}{control(careers.cardSecondaryBtn, "View details")}
      </div>),
    ],
  },
  {
    id: "floating",
    title: "Floating actions and island",
    scope: "Share the clinical action tones and tap targets across desktop and mobile. The landing dock has its own glass and scroll transition.",
    pages: [["Right-side FAB", "/specialities/orthopaedics"], ["Emergency FAB", "/emergency"], ["Landing island", "/#patient-stories"], ["Island variation", "/island-actions-preview#patient-stories"]],
    examples: [
      example("Right-side primary", "ClinicalFloatingSideActions · primaryIcon", rightAction(<>Find a<br />Specialist</>, <Stethoscope aria-hidden="true" />, fab.primaryIcon)),
      example("Right-side secondary", "ClinicalFloatingSideActions · boxIconWrap", rightAction(<>Second<br />Opinion</>, <FileCheck2 aria-hidden="true" />)),
      example("Right-side Pulse", "ClinicalFloatingSideActions · secondary Pulse container", rightAction(<>Ask<br />Pulse</>, <HeartPulse aria-hidden="true" />)),
      example("Right-side emergency", "ClinicalFloatingSideActions · emergencyIcon", rightAction("Call", <Phone aria-hidden="true" />, fab.emergencyIcon)),
      example("Mobile clinical actions", "ClinicalFloatingSideActions · primary / call / Pulse", <div className={styles.controls}>
        {control(fab.primary, "Find a doctor")}
        {iconControl(`${fab.callAction} ${styles.mobileIcon}`, "Call", <Phone aria-hidden="true" />)}
        {iconControl(`${fab.pulseAction} ${styles.mobileIcon}`, "Ask Pulse", <HeartPulse aria-hidden="true" />)}
      </div>),
      example("Mobile emergency actions", "ClinicalFloatingSideActions · emergencyCall", <div className={styles.controls}>
        {iconControl(`${fab.pulseAction} ${styles.mobileIcon}`, "Ask Pulse", <HeartPulse aria-hidden="true" />)}
        {control(`${fab.emergencyCall} ${styles.mobileEmergency}`, <><Phone aria-hidden="true" />Call us</>)}
      </div>),
      example("Landing island", "NHSearchExperience · stacked dock", <div className={styles.controls}>
        {islandAction("Book Appt", "book-appointment")}{islandAction("Checkups", "checkups")}
      </div>, "dark"),
      example("Island preview · inline", "NHSearchExperience · inline actions", <div className={styles.controls} data-island-actions="inline">
        {islandAction("Book Appointment", "book-appointment")}{islandAction("Health Checkups", "checkups")}
      </div>, "dark"),
      example("Island preview · stacked", "NHSearchExperience · mobile preview", <div className={styles.controls} data-island-actions="stacked">
        {islandAction("Appointments", "book-appointment")}{islandAction("Checkups", "checkups")}
      </div>, "dark"),
    ],
  },
  {
    id: "selection",
    title: "Search, filters, and tabs",
    scope: "Share selection, focus, and remove states across chips and filter pills. Tabs and date or time selectors keep their own interaction semantics.",
    pages: [["Symptoms", "/symptoms"], ["Doctor results", "/search/doctors?design=d21"], ["Health checkups", "/health-checkups"]],
    examples: [
      example("Hero composer pills", "NHSearchExperience · insideActionPill", <div className={styles.controls}>
        {control(island.insideActionPill, <><Stethoscope className={island.insideActionIcon} aria-hidden="true" /><span>Book Appointment</span></>)}
        {control(island.insideActionPill, <span>Checkups</span>)}
      </div>, "media"),
      example("Location selector pill", "NHSearchExperience · locationPill", control(island.locationPill, <><MapPin aria-hidden="true" />Bangalore <ChevronDown aria-hidden="true" /></>), "media"),
      example("Quick search option", "NHSearchExperience · actionPill", control(island.actionPill, <><Search aria-hidden="true" />Find a doctor</>), "dark"),
      example("Pulse composer controls", "NHSearchExperience · attach / record / send", <div className={styles.controls}>
        {iconControl(island.pulseComposerAttachBtn, "Attach a file", <Paperclip aria-hidden="true" />)}
        {iconControl(island.pulseComposerMicBtn, "Record", <Mic aria-hidden="true" />)}
        {iconControl(`${island.pulseComposerMicBtn} ${island.pulseComposerMicActive}`, "Recording", <Mic aria-hidden="true" />)}
        {iconControl(island.pulseComposerSendBtn, "Send", <ArrowRight aria-hidden="true" />)}
        {control(island.pulseComposerSendBtn, <ArrowRight aria-hidden="true" />, { disabled: true, "aria-label": "Send unavailable" })}
      </div>, "dark"),
      example("Mobile hero actions", "NHSearchExperience · mwebHeroActionBtn", <div className={styles.controls}>
        {control(island.mwebHeroActionBtn, <><Stethoscope aria-hidden="true" /><span>Book Appointment</span></>)}
        {control(island.mwebHeroActionBtn, <span>Checkups</span>)}
      </div>, "media"),
      example("Clinical filter chips", "LibrarySubFilterTabs · chip / pressed", <FilterExample />),
      example("Doctor filter and selected slot", "DoctorControlChip · chip / aria-pressed", <div className={styles.controls}>
        {control(doctorChip.chip, "Video consult")}{control(doctorChip.chip, "10:15 AM", { "aria-pressed": true })}
      </div>),
      example("Applied filter", "AppliedFilterChip · chip + neutral", control(`${doctorChip.chip} ${applied.chip} ${applied.neutral}`, <><span>Cardiac Surgeon</span><X aria-hidden="true" /></>)),
      example("Appointment dates", "DoctorCard · dates / active / unavailable", <div className={`${dateCard.dates} ${styles.dateExample}`}>
        {control("", <><span>Mon</span><strong>07</strong></>, { "aria-pressed": true })}
        {control("", <><span>Tue</span><strong>08</strong></>, { "aria-disabled": true })}
        {control("", <><span>Wed</span><strong>09</strong></>)}
      </div>),
      example("Underlined page tabs", "EmergencyPage · tabList", <div className={emergency.tabList} role="tablist" aria-label="Emergency tabs">
        {control("", <span className={emergency.tabLabel}>Overview</span>, { role: "tab", "aria-selected": true })}
        {control("", <span className={emergency.tabLabel}>Expertise</span>, { role: "tab", "aria-selected": false })}
      </div>),
      example("Segmented sign-in method", "NavbarLoginModal · tabs", <SegmentedExample />),
      example("Filter sheet actions", "ArticlesLibrary · sheetResetBtn / sheetApplyBtn", <div className={styles.controls}>
        {control(article.sheetResetBtn, "Reset")}{control(article.sheetApplyBtn, "Apply filters", { "aria-label": "Apply filters" })}
      </div>),
    ],
  },
  {
    id: "transactions",
    title: "Booking and forms",
    scope: "Reuse one submit base for booking and forms. Keep selection, validation, loading, and payment-specific behavior in their flows.",
    pages: [["Appointment entry", "/book-an-appointment"], ["Health checkups", "/health-checkups"], ["Contact us", "/contact-us"]],
    examples: [
      example("Booking submit", "BookingDockSurface · submit", control(booking.submit, "Continue to payment")),
      example("Booking secondary", "BookingDockSurface · submit + secondary", control(`${booking.submit} ${booking.secondary}`, "Change patient")),
      example("Unavailable submit", "BookingDockSurface · disabled", control(booking.submit, "Continue", { disabled: true })),
      example("Booking outcome pair", "BookingOutcomeActions · primary / secondary", <div className={styles.controls}>
        {control(`${outcome.action} ${outcome.secondary}`, "Go to bookings")}
        {control(`${outcome.action} ${outcome.primary}`, <>View appointment <ArrowUpRight aria-hidden="true" /></>)}
      </div>),
      example("Next available slot", "DoctorCard · nextAvailableCta", control(dateCard.nextAvailableCta, "See next available slot")),
      example("Add to calendar", "BookingOutcomeActions · secondary icon action", control(`${outcome.action} ${outcome.secondary}`, <><CalendarDays aria-hidden="true" /> Add to calendar</>)),
      example("Authentication submit", "NavbarLoginModal · primary", control(auth.primary, "Get OTP")),
      example("Authentication alternate", "NavbarLoginModal · secondary", control(auth.secondary, "Continue with Google")),
    ],
  },
  {
    id: "icon-controls",
    title: "Icon buttons and carousel controls",
    scope: "Unify carousel arrows and dots across content rails. Dismiss, play, mute, and location controls can share tap-target and focus rules.",
    pages: [["Emergency guide", "/emergency"], ["Patient stories", "/#patient-stories"], ["Editorial carousels", "/news-media"]],
    examples: [
      example("Top arrows and dots", "RailScrollButton · top / CarouselPagination", <RailExample placement="top" />),
      example("Edge arrows and dark dots", "RailScrollButton · edge / dark pagination", <RailExample placement="edge" surface="dark" />, "dark"),
      example("Compact rail arrows", "RailScrollButton · default face", <div className={styles.controls}>
        <RailScrollButton direction="previous" aria-label="Previous" /><RailScrollButton direction="next" aria-label="Next" />
      </div>),
      example("Patient story controls", "PatientStories · arrowBtn / muteBtn", <div className={styles.controls}>
        {iconControl(stories.arrowBtn, "Next story", <ChevronRight aria-hidden="true" />)}
        {iconControl(stories.muteBtn, "Mute video", <VolumeX aria-hidden="true" />)}
      </div>, "media"),
      example("Video play", "DoctorOverviewCarousel · playButton", iconControl(`${video.playButton} ${emergency.videoPlay}`, "Play video", <Play className={video.playIcon} aria-hidden="true" />), "media"),
      example("Sheet and dialog close", "SheetCloseButton · control / modalControl", <div className={styles.controls}>
        {iconControl(close.control, "Close sheet", <X aria-hidden="true" />)}
        {iconControl(close.modalControl, "Close dialog", <X aria-hidden="true" />)}
      </div>),
      example("Directions pill", "DirectionsPill · pill", control(`${directions.pill} ${styles.borderless}`, <><MapPin aria-hidden="true" /> 2.4 km</>)),
      example("Share shortcut", "ShareWidget · shareBtn", iconControl(share.shareBtn, "Share", <Share2 aria-hidden="true" />)),
      example("Filter drawer trigger", "ArticlesLibrary · mobileFilterBtn", iconControl(`${article.mobileFilterBtn} ${styles.visibleControl}`, "Open filters", <SlidersHorizontal aria-hidden="true" />)),
      example("Disclosure", "ActionLabel · expandable text control", <DisclosureExample className={styles.textAction} />),
    ],
  },
];
