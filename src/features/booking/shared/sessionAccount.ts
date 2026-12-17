import { isNewPatientDemoSession } from "../../auth/demo-session";
import { NEW_PATIENT_DEMO_PHONE, type AuthIdentity } from "../design15/auth";

const ACCOUNT: AuthIdentity = { method: "email", value: "signed-in@nh.example" };
export const sessionAccount = (): AuthIdentity => isNewPatientDemoSession() ? { method: "mobile", value: NEW_PATIENT_DEMO_PHONE } : ACCOUNT;
