import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { isUnauthorizedError } from "@/lib/authUtils";
import Sidebar from "@/components/layout/sidebar";
import TopBar from "@/components/layout/topbar";
import StatsCard from "@/components/dashboard/stats-card";
import RecentActivity from "@/components/dashboard/recent-activity";
import ToolCard from "@/components/tools/tool-card";

export default function Home() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  const { data: userStats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/user/stats"],
    retry: false,
  });

  const { data: recentActivity } = useQuery({
    queryKey: ["/api/tool-usage/history"],
    retry: false,
  });

  const { data: favorites } = useQuery({
    queryKey: ["/api/favorites"],
    retry: false,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center mx-auto mb-4">
            <i className="fas fa-tools text-primary-foreground text-2xl"></i>
          </div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar />
      
      <main className="flex-1 overflow-auto">
        <TopBar />
        
        <div className="p-6" data-testid="dashboard-content">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-foreground mb-2">Dashboard</h2>
            <p className="text-muted-foreground">Welcome back! Here's your tool usage overview.</p>
          </div>
          
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <StatsCard
              title="Tools Used Today"
              value={userStats?.toolsUsedToday?.toString() || "0"}
              icon="fas fa-chart-line"
              bgColor="bg-primary/10"
              iconColor="text-primary"
              isLoading={statsLoading}
            />
            
            <StatsCard
              title="Files Processed"
              value={userStats?.filesProcessed?.toString() || "0"}
              icon="fas fa-file"
              bgColor="bg-accent/10"
              iconColor="text-accent"
              isLoading={statsLoading}
            />
            
            <StatsCard
              title="Usage Limit"
              value={`${userStats?.usagePercentage || 0}%`}
              icon="fas fa-gauge-high"
              bgColor="bg-destructive/10"
              iconColor="text-destructive"
              isLoading={statsLoading}
            />
            
            <StatsCard
              title="Favorite Tools"
              value={favorites?.length?.toString() || "0"}
              icon="fas fa-heart"
              bgColor="bg-chart-3/10"
              iconColor="text-chart-3"
            />
          </div>
          
          {/* Recent Activity & Favorites */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <RecentActivity activities={recentActivity || []} />
            
            <div className="bg-card rounded-lg p-6 border border-border">
              <h3 className="text-lg font-semibold text-card-foreground mb-4">Quick Access</h3>
              <div className="grid grid-cols-2 gap-4">
                <ToolCard
                  name="QR Generator"
                  icon="fas fa-qrcode"
                  bgColor="bg-primary/10"
                  iconColor="text-primary"
                  href="/tools/qr-generator"
                />
                
                <ToolCard
                  name="Image Editor"
                  icon="fas fa-image"
                  bgColor="bg-accent/10"
                  iconColor="text-accent"
                  href="/tools/image-converter"
                />
                
                <ToolCard
                  name="Password Gen"
                  icon="fas fa-key"
                  bgColor="bg-chart-3/10"
                  iconColor="text-chart-3"
                  href="/tools/password-generator"
                />
                
                <ToolCard
                  name="Text Tools"
                  icon="fas fa-font"
                  bgColor="bg-destructive/10"
                  iconColor="text-destructive"
                  href="/tools/text-tools"
                />
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
