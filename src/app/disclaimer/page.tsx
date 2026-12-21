import type { Metadata } from "next";
import { healthCatalogueEntry } from "@/lib/healthCatalogueEntry";
import BlogCtaBanner from "@/components/blog/BlogCtaBanner";
import styles from "./Disclaimer.module.css";

export const metadata: Metadata = {
  title: "Disclaimer | Narayana Health",
  description: "Read the disclaimer for materials provided on the Narayana Health website.",
};

export default function DisclaimerPage() {
  return (
    <div className={styles.page} data-nav-theme="light">
      <section className={styles.content} aria-labelledby="disclaimer-title">
        <h1 id="disclaimer-title">Disclaimer</h1>
        <p>
          The materials on Narayana Hrudayalaya&rsquo;s website are provided on an <strong>&lsquo;as is&rsquo;</strong> and <strong>&lsquo;as available&rsquo;</strong> basis without warranties of any kind.
          Narayana Hrudayalaya makes no warranties, expressed or implied, and hereby disclaims and negates all other warranties including, without limitation, implied warranties or conditions of merchantability, fitness for a particular purpose, or non-infringement of intellectual property or other violation of rights.
          Further, Narayana Hrudayalaya does not warrant or make any representations concerning the accuracy, likely results, or reliability of the use of the materials on its website or otherwise relating to such materials or on any sites linked to this site.
        </p>
      </section>
      <BlogCtaBanner
        bg="white"
        title="Connect with a Narayana Health Specialist Today"
        subtitle="Whether you need an in-person clinical opinion, advanced surgical evaluation, or second opinion — our 4,500+ super-specialists are here to guide you."
        primaryBtn={{ href: "/book-an-appointment", text: "Find a Specialist" }}
        secondaryBtn={{ href: healthCatalogueEntry("package"), text: "Explore Health Packages" }}
      />
    </div>
  );
}
