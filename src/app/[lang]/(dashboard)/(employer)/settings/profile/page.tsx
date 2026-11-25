import { redirect } from "next/navigation";

// Company details moved to the profile. Old links still work.
export default function ProfilePage() {
  redirect("/employer/profile/edit?step=contact");
}
