"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/components/auth";
import { Spinner } from "@/components/ui";

// El acceso es un modal: /login lleva al inicio y lo abre (enlaces antiguos o compartidos).
export default function LoginPage() {
  const router = useRouter();
  const { user, loading, openLogin } = useAuth();
  useEffect(() => {
    if (loading) return;
    if (!user) openLogin();
    router.replace("/");
  }, [loading, user, openLogin, router]);
  return <Spinner label="Abriendo el acceso" />;
}
