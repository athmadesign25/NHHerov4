import type { Metadata } from "next";
import PatientServices from "./PatientServices";

export const metadata: Metadata = {
  title: "Patient & Visitors Guide | Narayana Health",
  description: "Plan your visit, book an appointment, explore health checkups and find support from Narayana Health.",
};

export default function Page() {
  return <PatientServices />;
}
