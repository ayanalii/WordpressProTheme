import { Card, CardContent } from "@/components/ui/card";

interface Activity {
  id: string;
  toolId: string;
  inputData: any;
  outputData: any;
  createdAt: string;
}

interface RecentActivityProps {
  activities: Activity[];
}

export default function RecentActivity({ activities }: RecentActivityProps) {
  const getToolInfo = (toolId: string) => {
    // Map common tool IDs to display information
    const toolMap: Record<string, { name: string; icon: string; bgColor: string; iconColor: string; description: string }> = {
      'qr-generator': {
        name: 'QR Code Generator',
        icon: 'fas fa-qrcode',
        bgColor: 'bg-primary/10',
        iconColor: 'text-primary',
        description: 'Generated QR code'
      },
      'image-converter': {
        name: 'Image Converter',
        icon: 'fas fa-image',
        bgColor: 'bg-accent/10',
        iconColor: 'text-accent',
        description: 'Converted images'
      },
      'password-generator': {
        name: 'Password Generator',
        icon: 'fas fa-key',
        bgColor: 'bg-chart-3/10',
        iconColor: 'text-chart-3',
        description: 'Generated password'
      },
      'text-tools': {
        name: 'Text Tools',
        icon: 'fas fa-font',
        bgColor: 'bg-destructive/10',
        iconColor: 'text-destructive',
        description: 'Processed text'
      }
    };

    return toolMap[toolId] || {
      name: 'Unknown Tool',
      icon: 'fas fa-tools',
      bgColor: 'bg-muted/10',
      iconColor: 'text-muted-foreground',
      description: 'Tool usage'
    };
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));

    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes} min ago`;
    
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours}h ago`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays}d ago`;
  };

  return (
    <Card>
      <CardContent className="p-6">
        <h3 className="text-lg font-semibold text-card-foreground mb-4">Recent Activity</h3>
        
        {activities.length === 0 ? (
          <div className="text-center py-8">
            <i className="fas fa-clock text-muted-foreground text-4xl mb-4"></i>
            <p className="text-muted-foreground">No recent activity</p>
            <p className="text-sm text-muted-foreground mt-1">
              Start using tools to see your activity here
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {activities.slice(0, 5).map((activity, index) => {
              const tool = getToolInfo(activity.toolId);
              
              return (
                <div 
                  key={activity.id || index} 
                  className="flex items-center gap-4 p-3 rounded-md bg-muted/50 hover:bg-muted transition-colors"
                  data-testid={`activity-item-${index}`}
                >
                  <div className={`w-10 h-10 ${tool.bgColor} rounded-lg flex items-center justify-center`}>
                    <i className={`${tool.icon} ${tool.iconColor}`}></i>
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-card-foreground">{tool.name}</p>
                    <p className="text-sm text-muted-foreground">{tool.description}</p>
                  </div>
                  <span className="text-sm text-muted-foreground">
                    {formatTimeAgo(activity.createdAt)}
                  </span>
                </div>
              );
            })}
            
            {activities.length > 5 && (
              <div className="text-center pt-2">
                <button className="text-sm text-primary hover:underline" data-testid="link-view-all-activity">
                  View all activity
                </button>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
