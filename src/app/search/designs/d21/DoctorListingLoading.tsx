"use client";

import { usePathname } from "next/navigation";
import { getSearchTabFromPathname } from "@/features/search/searchTabs";
import DoctorResultSkeleton from "./DoctorResultSkeleton";
import layout from "../d3/Design3SearchResults.module.css";
import grid from "../d17/Design17SearchResults.module.css";
import styles from "./DoctorListingLoading.module.css";
import search from "../../search.module.css";

/** Only shown while the route is genuinely loading, never for local filters. */
export default function DoctorListingLoading() {
  const pathname = usePathname();
  if (getSearchTabFromPathname(pathname).id !== "doctors") {
    return <div className={search.previewLoading} role="status">Loading search results…</div>;
  }
  return <div className={`${layout.page} ${layout.doctorPage}`} data-design="d21" data-nav-theme="light" aria-busy="true">
    <p role="status" className={layout.srOnly}>Finding doctors…</p>
    <div className={layout.container} aria-hidden="true">
      <div className={styles.header}><span/><span/><span/></div>
      <div className={styles.search}/>
      <div className={styles.chips}><span/><span/><span/></div>
      <div className={layout.layout}>
        <div className={`${layout.sidebar} ${styles.filters}`}><span/><span/><span/><span/></div>
        <div className={`${layout.grid} ${grid.grid}`} aria-busy="true">
          {Array.from({ length: 6 }, (_, index) => <DoctorResultSkeleton key={index}/>)}
        </div>
      </div>
    </div>
  </div>;
}
