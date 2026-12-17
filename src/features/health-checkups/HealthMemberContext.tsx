"use client";

import type { CitySelection } from "./design12/cityCatalogue";
import { createContext, useContext, type Dispatch, type SetStateAction } from "react";
import type { FacilityId } from "./catalog";

export type HealthSelection = { facilityId: FacilityId; ids: string[]; memberId: string | null };

export const HealthMemberContext = createContext<{
  rememberAddOrigin: (id: string, bounds: DOMRectReadOnly) => void;
  takeAddOrigin: (id?: string) => DOMRectReadOnly | null;
  unitSelection: CitySelection;
  setUnitSelection: Dispatch<SetStateAction<CitySelection>>;
  citySelection: CitySelection;
  setCitySelection: Dispatch<SetStateAction<CitySelection>>;
  ready: boolean;
  confirmMember: () => void;
  selection: HealthSelection | null;
  rememberSelection: (selection: HealthSelection | null) => void;
} | null>(null);

export function useHealthMember() {
  const context = useContext(HealthMemberContext);
  if (!context) throw new Error("Health booking requires the health-checkup layout.");
  return context;
}
