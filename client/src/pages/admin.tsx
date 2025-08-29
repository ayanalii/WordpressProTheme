import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { isUnauthorizedError } from "@/lib/authUtils";
import Sidebar from "@/components/layout/sidebar";
import TopBar from "@/components/layout/topbar";
import StatsCard from "@/components/dashboard/stats-card";
import { Card, CardContent } from "@/components/ui/card";

export default function Admin() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading, user } = useAuth();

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

  const { data: adminStats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/admin/stats"],
    retry: false,
  });

  const { data: popularTools } = useQuery({
    queryKey: ["/api/admin/popular-tools"],
    retry: false,
  });

  const { data: recentUsers } = useQuery({
    queryKey: ["/api/admin/recent-users"],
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

  // Check if user is admin
  if (user?.role !== 'admin') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="w-full max-w-md mx-4">
          <CardContent className="pt-6">
            <div className="text-center">
              <i className="fas fa-lock text-destructive text-4xl mb-4"></i>
              <h1 className="text-2xl font-bold text-foreground mb-2">Access Denied</h1>
              <p className="text-muted-foreground">
                You don't have permission to access the admin panel.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar />
      
      <main className="flex-1 overflow-auto">
        <TopBar />
        
        <div className="p-6" data-testid="admin-content">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-foreground mb-2">Admin Panel</h2>
            <p className="text-muted-foreground">Manage users, monitor usage, and view analytics.</p>
          </div>
          
          {/* Admin Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <StatsCard
              title="Total Users"
              value={adminStats?.totalUsers?.toString() || "0"}
              subtitle="+12% this month"
              icon="fas fa-users"
              bgColor="bg-primary/10"
              iconColor="text-primary"
              isLoading={statsLoading}
            />
            
            <StatsCard
              title="Active Today"
              value={adminStats?.activeToday?.toString() || "0"}
              subtitle="+5% from yesterday"
              icon="fas fa-chart-line"
              bgColor="bg-accent/10"
              iconColor="text-accent"
              isLoading={statsLoading}
            />
            
            <StatsCard
              title="Tools Used"
              value={adminStats?.toolsUsed?.toString() || "0"}
              subtitle="+28% this week"
              icon="fas fa-toolbox"
              bgColor="bg-chart-3/10"
              iconColor="text-chart-3"
              isLoading={statsLoading}
            />
            
            <StatsCard
              title="Server Load"
              value={`${adminStats?.serverLoad || 0}%`}
              subtitle="Optimal"
              icon="fas fa-server"
              bgColor="bg-destructive/10"
              iconColor="text-destructive"
              isLoading={statsLoading}
            />
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* User Management */}
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-card-foreground">Recent Users</h3>
                  <button className="text-sm text-primary hover:underline" data-testid="link-view-all-users">
                    View All
                  </button>
                </div>
                
                <div className="space-y-3">
                  {recentUsers?.slice(0, 5).map((user: any, index: number) => (
                    <div key={user.id} className="flex items-center gap-3 p-3 rounded-md hover:bg-muted/50" data-testid={`user-item-${index}`}>
                      <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                        <span className="text-primary-foreground text-sm font-semibold">
                          {user.firstName?.[0] || user.email[0].toUpperCase()}
                        </span>
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-card-foreground">
                          {user.firstName && user.lastName ? `${user.firstName} ${user.lastName}` : user.email}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {user.email} • {user.role === 'admin' ? 'Admin' : 'User'}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-card-foreground">{user.usageCount || 0} tools used</p>
                        <p className="text-xs text-muted-foreground">
                          {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'New'}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
            
            {/* Tool Usage Analytics */}
            <Card>
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold text-card-foreground mb-4">Popular Tools</h3>
                
                <div className="space-y-4">
                  {popularTools?.slice(0, 5).map((tool: any, index: number) => (
                    <div key={tool.id} className="flex items-center gap-4" data-testid={`popular-tool-${index}`}>
                      <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                        <i className={`${tool.icon} text-primary`}></i>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-medium text-card-foreground">{tool.name}</span>
                          <span className="text-sm text-muted-foreground">{tool.usageCount} uses</span>
                        </div>
                        <div className="w-full bg-muted rounded-full h-2">
                          <div 
                            className="bg-primary h-2 rounded-full" 
                            style={{ width: `${Math.min((tool.usageCount / (popularTools[0]?.usageCount || 1)) * 100, 100)}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
