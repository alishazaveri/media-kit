"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { IS_FULLY_FREE } from "@/lib/features";
import { PlanTab } from "@/components/dashboard/PlanTab";
import { DashboardTopBar } from "@/components/dashboard/DashboardTopBar";
import { useDashboard } from "@/components/dashboard/DashboardContext";
import { useUser } from "@/contexts/UserContext";

export default function PlanPage() {
  const { sidebarCollapsed, setSidebarCollapsed } = useDashboard();
  const { username, profilePic } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (IS_FULLY_FREE) router.replace("/app/dashboard");
  }, [router]);

  if (IS_FULLY_FREE) return null;

  return (
    <>
      <DashboardTopBar
        appUsername={username}
        profilePic={profilePic}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        onLogout={async () => { await axios.post("/api/auth/logout").catch(() => {}); window.location.href = "/app/login"; }}
      />
      <div className="flex-1 overflow-hidden">
        <PlanTab />
      </div>
    </>
  );
}
