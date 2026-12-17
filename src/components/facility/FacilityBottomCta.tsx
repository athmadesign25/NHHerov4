"use client";

import { useState } from "react";
import BlogCtaBanner from "@/components/blog/BlogCtaBanner";
import PatientEnquiryModal from "@/components/ui/PatientEnquiryModal";

interface FacilityBottomCtaProps {
  unitName: string;
  bookingHref: string;
}

export default function FacilityBottomCta({
  unitName,
  bookingHref,
}: FacilityBottomCtaProps) {
  const [isEnquiryOpen, setIsEnquiryOpen] = useState(false);

  return (
    <>
      <BlogCtaBanner
        title="Connect with a Narayana Health Specialist Today"
        phoneMobileLabel="Call 24×7"
        subtitle="Book a doctor consultation, or reach out with a question for treatment guidance, cost estimates, or international patient assistance."
        primaryBtn={{ href: bookingHref, text: "Book Doctor Appointment" }}
        secondaryBtn={{
          onClick: () => setIsEnquiryOpen(true),
          text: "Have a Question? Contact Us",
        }}
      />
      <PatientEnquiryModal
        isOpen={isEnquiryOpen}
        onClose={() => setIsEnquiryOpen(false)}
        contextTitle={unitName}
      />
    </>
  );
}
