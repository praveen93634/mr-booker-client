import type { Metadata } from "next";
import { ProfileView } from "@/features/profile/components/profile-view";

export const metadata: Metadata = {
  title: "Profile — Mr. Booker Desk",
  description: "View your account profile, status, and session settings.",
};

export default function ProfilePage() {
  return <ProfileView />;
}
