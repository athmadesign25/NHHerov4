import { Phone } from "lucide-react";
import BlogCtaBanner from "@/components/blog/BlogCtaBanner";
import DoctorProfileEnquiry from "../DoctorProfileEnquiry";
import styles from "./DoctorProfileHelp2.module.css";

export default function DoctorProfileHelp2({ doctorName }: {
  doctorName: string; hasEnquiry?: boolean; contact?: string;
}) {
  return <BlogCtaBanner id="profile-help" compact bg="transparent" content={
    <div className={styles.layout}>
      <header className={styles.heading}>
        <h2>Need help booking with {doctorName}?</h2>
        <p>Call our booking team or request a callback for help choosing a location and appointment time.</p>
        <a className={styles.call} href="tel:08067506836"><Phone size={18} aria-hidden />Call 08067506836</a>
      </header>
      <DoctorProfileEnquiry doctorName={doctorName} embedded presentation="banner" />
    </div>
  } />;
}
