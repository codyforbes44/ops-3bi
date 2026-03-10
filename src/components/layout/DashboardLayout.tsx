import { SidebarProvider, SidebarTrigger, SidebarInset } from "@/components/ui/sidebar";
import AppSidebar from "./AppSidebar";
import MobileBottomNav from "./MobileBottomNav";
import PageBreadcrumb from "./PageBreadcrumb";
import SupportChat from "@/components/chat/SupportChat";
import CommandPalette from "@/components/CommandPalette";
import KeyboardShortcutsModal from "@/components/KeyboardShortcutsModal";
import NotificationCenter from "@/components/dashboard/NotificationCenter";
import ThemeToggle from "@/components/ThemeToggle";
import TopLoadingBar from "@/components/TopLoadingBar";
import { useEngagementTracking } from "@/hooks/useEngagementTracking";
import { useNetworkStatus } from "@/hooks/useNetworkStatus";
import { motion } from "framer-motion";

const pageVariants = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.25, ease: "easeOut" as const } },
};

const DashboardLayout = ({ children }: { children: React.ReactNode }) => {
  useEngagementTracking();
  useNetworkStatus();

  return (
    <SidebarProvider>
      {/* Skip link for a11y */}
      <a href="#main-content" className="skip-to-main">Skip to main content</a>
      <TopLoadingBar />
      <div className="flex min-h-screen w-full">
        <AppSidebar />
        <SidebarInset>
          <header className="sticky top-0 z-30 flex h-12 sm:h-14 items-center gap-4 border-b bg-background/95 backdrop-blur-md px-4 sm:px-6">
            <SidebarTrigger className="hidden md:flex" aria-label="Toggle sidebar" />
            <PageBreadcrumb />
            <div className="ml-auto flex items-center gap-1">
              <kbd className="hidden lg:inline-flex pointer-events-none h-6 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground mr-1">
                <span className="text-xs">⌘</span>K
              </kbd>
              <NotificationCenter />
              <ThemeToggle />
            </div>
          </header>
          <motion.main
            id="main-content"
            key={typeof window !== "undefined" ? window.location.pathname : ""}
            variants={pageVariants}
            initial="initial"
            animate="animate"
            className="flex-1 p-4 sm:p-6 pb-[calc(var(--bottom-nav-height)+1rem)] md:pb-6"
          >
            {children}
          </motion.main>
        </SidebarInset>
      </div>
      <MobileBottomNav />
      <CommandPalette />
      <KeyboardShortcutsModal />
      <SupportChat />
    </SidebarProvider>
  );
};

export default DashboardLayout;
