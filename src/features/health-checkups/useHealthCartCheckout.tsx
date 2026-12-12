"use client";

import { useState } from "react";
import LoginModal from "@/features/auth/LoginModal";
import type { AuthIdentity } from "@/features/booking/shared/types";
import HealthMemberSelection from "./HealthMemberSelection";

export default function useHealthCartCheckout(signedIn: boolean, memberId: string | null, onReview: (id: string) => void) {
  const [identity, setIdentity] = useState<AuthIdentity>();
  const [prompt, setPrompt] = useState<"login" | "member" | null>(null);
  const nextStep = !signedIn ? "login" : memberId ? "review" : "member";

  function start() {
    if (nextStep === "review" && memberId) onReview(memberId);
    else setPrompt(signedIn ? "member" : "login");
  }

  const dialog = prompt === "login" ? <LoginModal isOpen manageFocus previewOtp
    description="Sign in to choose who this checkup is for and continue with your selection."
    onLoginSuccess={value => { setIdentity(value); setPrompt("member"); }}
    onClose={() => setPrompt(current => current === "login" ? null : current)} />
    : prompt === "member" && signedIn ? <HealthMemberSelection identity={identity} onDismiss={() => setPrompt(null)}
      onSelected={id => { setPrompt(null); onReview(id); }} /> : null;

  return { identity, nextStep, start, dialog, onReview } as const;
}
