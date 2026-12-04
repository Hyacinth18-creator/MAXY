"use client";

import { useRouter } from "next/navigation";
import { AuthPane } from "@/components/auth-pane";

export default function RegisterPage() {
  const router = useRouter();
  return <AuthPane mode="sign-up" onClose={() => router.push("/")} />;
}
