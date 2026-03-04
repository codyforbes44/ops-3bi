import { SidebarProvider, SidebarTrigger, SidebarInset } from "@/components/ui/sidebar";
import AppSidebar from "./AppSidebar";
import SupportChat from "@/components/chat/SupportChat";
import { useEngagementTracking } from "@/hooks/useEngagementTracking";
import { useNetworkStatus } from "@/hooks/useNetworkStatus";

const DashboardLayout = ({ children }: { children: React.ReactNode }) => {
  useEngagementTracking();
  useNetworkStatus();

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        <AppSidebar />
        <SidebarInset>
          <header className="flex h-12 sm:h-14 items-center gap-4 border-b px-4 sm:px-6">
            <SidebarTrigger />
          </header>
          <main className="flex-1 p-4 sm:p-6">{children}</main>
        </SidebarInset>
      </div>
      <SupportChat />
    </SidebarProvider>
  );
};

export default DashboardLayout;
