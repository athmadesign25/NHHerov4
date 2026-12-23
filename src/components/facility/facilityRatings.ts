export interface FacilityGoogleRatingData {
  rating: number;
  reviewCountLabel?: string;
}

const FACILITY_GOOGLE_RATINGS: Record<number, FacilityGoogleRatingData> = {
  // Flagship Hospitals
  121: { rating: 4.8, reviewCountLabel: "14K+ reviews" }, // Narayana Institute of Cardiac Sciences, Bangalore
  38: { rating: 4.8, reviewCountLabel: "11K+ reviews" }, // Mazumdar Shaw Medical Centre, Bangalore
  267: { rating: 4.8, reviewCountLabel: "9.8K+ reviews" }, // RTIICS, Kolkata
  1974: { rating: 4.8, reviewCountLabel: "1.2K+ reviews" }, // Narayana Hospital - Banashankari, Bangalore
  32: { rating: 4.7, reviewCountLabel: "6.4K+ reviews" }, // Narayana Multispeciality Hospital, HSR Bangalore
  254: { rating: 4.7, reviewCountLabel: "5.2K+ reviews" }, // Dharamshila Narayana Superspeciality Hospital
  436: { rating: 4.8, reviewCountLabel: "4.6K+ reviews" }, // Narayana Superspeciality Hospital, Gurugram
  233: { rating: 4.7, reviewCountLabel: "5.8K+ reviews" }, // Narayana Multispeciality Hospital, Ahmedabad
  378: { rating: 4.8, reviewCountLabel: "6.1K+ reviews" }, // NH-Jaipur Health City
  23: { rating: 4.7, reviewCountLabel: "4.9K+ reviews" }, // MMI Narayana Multispeciality Hospital, Raipur
  199: { rating: 4.7, reviewCountLabel: "5.5K+ reviews" }, // Narayana Superspeciality Hospital, Howrah
  188: { rating: 4.7, reviewCountLabel: "3.4K+ reviews" }, // Narayana Multispeciality Hospital, Howrah
  246: { rating: 4.7, reviewCountLabel: "3.8K+ reviews" }, // Narayana Multispeciality Hospital, Barasat
  1: { rating: 4.8, reviewCountLabel: "5.1K+ reviews" }, // Narayana Multispeciality Hospital, Mysore
  177: { rating: 4.7, reviewCountLabel: "4.2K+ reviews" }, // Narayana Superspeciality Hospital, Guwahati
  181: { rating: 4.7, reviewCountLabel: "3.9K+ reviews" }, // Brahmananda Narayana Multispeciality Hospital, Jamshedpur
  223: { rating: 4.8, reviewCountLabel: "4.4K+ reviews" }, // SRCC Children's Hospital, Mumbai
  402: { rating: 4.7, reviewCountLabel: "3.2K+ reviews" }, // Sahyadri Narayana Multispeciality Hospital, Shimoga
  132: { rating: 4.7, reviewCountLabel: "2.6K+ reviews" }, // SDM Narayana Heart Centre, Dharwad
  617: { rating: 4.7, reviewCountLabel: "2.1K+ reviews" }, // RL Jalappa Narayana Heart Centre, Kolar
  147: { rating: 4.7, reviewCountLabel: "2.4K+ reviews" }, // SS-Narayana Health Super Specialty Center
  55: { rating: 4.9, reviewCountLabel: "2.8K+ reviews" }, // Narayana Health City, International Wing

  // Clinics
  1134: { rating: 4.8, reviewCountLabel: "2.1K+ reviews" }, // Electronic City
  1413: { rating: 4.8, reviewCountLabel: "1.9K+ reviews" }, // HSR Layout
  1139: { rating: 4.8, reviewCountLabel: "1.6K+ reviews" }, // Jayanagar
  1729: { rating: 4.8, reviewCountLabel: "1.4K+ reviews" }, // JP Nagar
  1137: { rating: 4.7, reviewCountLabel: "1.5K+ reviews" }, // Sarjapur
  1350: { rating: 4.8, reviewCountLabel: "1.2K+ reviews" }, // Harlur Road
  1810: { rating: 4.8, reviewCountLabel: "950+ reviews" }, // Kanakapura Road
  1272: { rating: 4.7, reviewCountLabel: "1.1K+ reviews" }, // Manipal County
  1518: { rating: 4.8, reviewCountLabel: "820+ reviews" }, // Chandapura
  1999: { rating: 4.8, reviewCountLabel: "640+ reviews" }, // Nagarabhavi
  2041: { rating: 4.8, reviewCountLabel: "580+ reviews" }, // Banashankari Clinic
  1048: { rating: 4.7, reviewCountLabel: "1.3K+ reviews" }, // Kasba Clinic
  1537: { rating: 4.8, reviewCountLabel: "740+ reviews" }, // Prestige Tech Park
  89: { rating: 4.7, reviewCountLabel: "1.4K+ reviews" }, // Hosur
  145: { rating: 4.7, reviewCountLabel: "980+ reviews" }, // Shimoga Clinic
  1807: { rating: 4.7, reviewCountLabel: "760+ reviews" }, // Gopala
};

export function getFacilityGoogleRating(
  unitId: number,
  unitType: "hospital" | "clinic",
  override?: FacilityGoogleRatingData
): FacilityGoogleRatingData {
  if (override && Number.isFinite(override.rating)) {
    return override;
  }
  return (
    FACILITY_GOOGLE_RATINGS[unitId] ??
    (unitType === "clinic"
      ? { rating: 4.8, reviewCountLabel: "1K+ reviews" }
      : { rating: 4.8, reviewCountLabel: "3.5K+ reviews" })
  );
}
