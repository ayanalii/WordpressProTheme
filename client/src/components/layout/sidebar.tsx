import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";

export default function Sidebar() {
  const [location] = useLocation();
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  const navigation = [
    { name: "Dashboard", href: "/", icon: "fas fa-tachometer-alt" },
    { name: "Tools", href: "/tools", icon: "fas fa-toolbox", children: [
      { name: "QR Generator", href: "/tools/qr-generator", icon: "fas fa-qrcode" },
      { name: "Image Converter", href: "/tools/image-converter", icon: "fas fa-image" },
      { name: "Password Generator", href: "/tools/password-generator", icon: "fas fa-key" },
      { name: "Text Tools", href: "/tools/text-tools", icon: "fas fa-font" },
    ]},
  ];

  if (user?.role === 'admin') {
    navigation.push({ name: "Admin Panel", href: "/admin", icon: "fas fa-cog" });
  }

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}
      
      {/* Sidebar */}
      <aside 
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 bg-card border-r border-border transform transition-transform duration-300 ease-in-out lg:relative lg:transform-none",
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
        data-testid="sidebar"
      >
        <div className="p-6 border-b border-border">
          <Link href="/" className="flex items-center gap-3" data-testid="link-logo">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
              <i className="fas fa-tools text-primary-foreground text-lg"></i>
            </div>
            <div>
              <h1 className="font-bold text-lg text-card-foreground">ProTools</h1>
              <p className="text-xs text-muted-foreground">Professional Edition</p>
            </div>
          </Link>
        </div>
        
        <nav className="p-4 space-y-2">
          {navigation.map((item) => (
            <div key={item.name}>
              <Link 
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2 text-sm rounded-md transition-colors",
                  location === item.href 
                    ? "bg-secondary text-secondary-foreground" 
                    : "text-card-foreground hover:bg-secondary"
                )}
                data-testid={`nav-link-${item.name.toLowerCase().replace(/\s+/g, '-')}`}
              >
                <i className={`${item.icon} w-4`}></i>
                {item.name}
              </Link>
              
              {item.children && (
                <div className="ml-6 mt-1 space-y-1">
                  {item.children.map((child) => (
                    <Link
                      key={child.name}
                      href={child.href}
                      className={cn(
                        "flex items-center gap-3 px-3 py-2 text-sm rounded-md transition-colors",
                        location === child.href 
                          ? "bg-secondary text-secondary-foreground" 
                          : "text-card-foreground hover:bg-secondary"
                      )}
                      data-testid={`nav-link-${child.name.toLowerCase().replace(/\s+/g, '-')}`}
                    >
                      <i className={`${child.icon} w-4`}></i>
                      {child.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
          
          <div className="pt-4 border-t border-border">
            <button
              onClick={() => window.location.href = '/api/logout'}
              className="flex items-center gap-3 px-3 py-2 text-sm rounded-md text-card-foreground hover:bg-secondary transition-colors w-full text-left"
              data-testid="button-logout"
            >
              <i className="fas fa-sign-out-alt w-4"></i>
              Logout
            </button>
          </div>
        </nav>
      </aside>
      
      {/* Mobile toggle button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed top-4 left-4 z-50 p-2 rounded-md bg-card border border-border lg:hidden"
        data-testid="button-sidebar-toggle"
      >
        <i className="fas fa-bars text-card-foreground"></i>
      </button>
    </>
  );
}
