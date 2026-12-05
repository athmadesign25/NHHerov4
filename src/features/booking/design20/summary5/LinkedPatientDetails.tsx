import FilledContactIcon from "@/components/ui/FilledContactIcon";
import type { PatientDraft } from "../../design7/model";
import BookingAvatar from "../../shared/BookingAvatar";
import { memberDescription } from "./presentation";
import fields from "./MemberForm.module.css";
import styles from "./MemberSelection.module.css";

export default function LinkedPatientDetails({ patient, onDone }: { patient: PatientDraft; onDone: () => void }) {
  return <div className={styles.form}>
    <div className={fields.linkedBody}>
      <div className={styles.memberIdentity}>
        <BookingAvatar name={patient.name} colorfulInitials />
        <div className={fields.linkedIdentityText}>
          <strong>{patient.name}</strong>
          <p>{memberDescription(patient)}</p>
        </div>
      </div>
      <div className={fields.verification}>
        <strong>Verification successful</strong>
        <p>The member’s mobile number and email address have been updated.</p>
      </div>
      {(patient.phone || patient.email) && (
        <section className={fields.bookingContacts}>
          <h3>Updated contact details</h3>
          <dl>
            {patient.phone && (
              <div>
                <dt><FilledContactIcon kind="mobile" /><span className={fields.contactLabel}>Mobile number</span></dt>
                <dd>{patient.phone}</dd>
              </div>
            )}
            {patient.email && (
              <div>
                <dt><FilledContactIcon kind="email" /><span className={fields.contactLabel}>Email address</span></dt>
                <dd>{patient.email}</dd>
              </div>
            )}
          </dl>
        </section>
      )}
    </div>
    <footer className={styles.footer}><button type="button" className={styles.primary} onClick={onDone}>Done</button></footer>
  </div>;
}
