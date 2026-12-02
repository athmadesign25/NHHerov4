import type { Metadata } from "next";
import AcademicsPage from "./AcademicsPage";

export const metadata: Metadata = {
  title: "Academics | Narayana Health",
  description: "DNB, DrNB, fellowships, nursing and allied health programmes at Narayana Health's teaching hospitals.",
};

export default function Page() {
  return <AcademicsPage />;
}
