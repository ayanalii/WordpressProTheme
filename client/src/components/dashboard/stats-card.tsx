interface StatsCardProps {
  title: string;
  value: string;
  subtitle?: string;
  icon: string;
  bgColor: string;
  iconColor: string;
  isLoading?: boolean;
}

export default function StatsCard({ 
  title, 
  value, 
  subtitle, 
  icon, 
  bgColor, 
  iconColor, 
  isLoading = false 
}: StatsCardProps) {
  return (
    <div className="bg-card rounded-lg p-6 border border-border" data-testid="stats-card">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-muted-foreground" data-testid="stats-title">{title}</p>
          {isLoading ? (
            <div className="w-16 h-8 bg-muted rounded animate-pulse"></div>
          ) : (
            <p className="text-2xl font-bold text-card-foreground" data-testid="stats-value">{value}</p>
          )}
          {subtitle && (
            <p className="text-sm text-accent" data-testid="stats-subtitle">{subtitle}</p>
          )}
        </div>
        <div className={`w-12 h-12 ${bgColor} rounded-lg flex items-center justify-center`}>
          <i className={`${icon} ${iconColor}`}></i>
        </div>
      </div>
    </div>
  );
}
