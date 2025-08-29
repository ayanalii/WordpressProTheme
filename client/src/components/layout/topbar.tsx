import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "@/components/ui/theme-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function TopBar() {
  const { user } = useAuth();
  const { theme, setTheme } = useTheme();

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  const getInitials = (user: any) => {
    if (user?.firstName && user?.lastName) {
      return `${user.firstName[0]}${user.lastName[0]}`;
    }
    if (user?.email) {
      return user.email[0].toUpperCase();
    }
    return "U";
  };

  return (
    <header className="bg-card border-b border-border p-4 flex items-center justify-between" data-testid="topbar">
      <div className="flex items-center gap-4">
        <div className="hidden sm:flex items-center gap-4">
          <div className="relative">
            <Input
              type="search"
              placeholder="Search tools..."
              className="w-64 pl-10 pr-4"
              data-testid="input-search"
            />
            <i className="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground text-sm"></i>
          </div>
        </div>
      </div>
      
      <div className="flex items-center gap-4">
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={toggleTheme}
          data-testid="button-theme-toggle"
        >
          <i className={`fas ${theme === "dark" ? "fa-sun" : "fa-moon"}`}></i>
        </Button>
        
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center" data-testid="user-avatar">
            <span className="text-primary-foreground text-sm font-semibold">
              {getInitials(user)}
            </span>
          </div>
          <span className="hidden sm:block text-sm font-medium text-card-foreground" data-testid="user-name">
            {user?.firstName && user?.lastName 
              ? `${user.firstName} ${user.lastName}` 
              : user?.email || "User"
            }
          </span>
        </div>
      </div>
    </header>
  );
}
