import Image from "next/image";
import styles from "./NHCareDownloadStrip.module.css";

/** Reuses the home page's phone, screen and store artwork. */
export default function NHCareDownloadStrip() {
  return <section className={styles.strip} aria-label="Download the NH Care app">
    <div className={styles.artwork} aria-hidden>
      <Image src="/Mobile phone in hand.png" alt="" width={1019} height={1130} sizes="(max-width: 639px) 128px, 192px" className={styles.hand} />
      <Image src="/App Screens/Home Page.png" alt="" width={400} height={800} sizes="80px" className={styles.screen} />
      <Image src="/Mobile phone in hand Over lay.png" alt="" width={1019} height={1130} sizes="(max-width: 639px) 128px, 192px" className={styles.overlay} />
    </div>
    <div className={styles.main}>
    <div className={styles.copy}><h2>Download the NH Care app</h2><p>Your appointments, prescriptions and reports, anytime, anywhere.</p></div>
    <div className={styles.stores}>
      <a href="https://play.google.com/store/apps/details?id=org.narayanahealth.nhcare" target="_blank" rel="noopener noreferrer" aria-label="Get NH Care on Google Play (opens in a new tab)"><Image src="/Google play.svg" alt="Get it on Google Play" width={140} height={46} /></a>
      <a href="https://apps.apple.com/in/app/nh-care-consult-a-doctor/id1527084992" target="_blank" rel="noopener noreferrer" aria-label="Download NH Care on the App Store (opens in a new tab)"><Image src="/App store.svg" alt="Download on the App Store" width={140} height={46} /></a>
    </div>
    </div>
    <div className={styles.qr}><p><span>Scan QR on mobile to</span><span>download the NH Care app</span></p><Image src="/app-download-QR.png" alt="QR code to download the NH Care app" width={144} height={144} /></div>
  </section>;
}
