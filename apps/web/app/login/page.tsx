"use client";

import { useRouter } from "next/navigation";
import { AuthPane } from "@/components/auth-pane";

export default function LoginPage() {
  const router = useRouter();
  return <AuthPane mode="sign-in" onClose={() => router.push("/")} />;
}
