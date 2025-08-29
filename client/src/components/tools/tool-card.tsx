import { Link } from "wouter";

interface ToolCardProps {
  name: string;
  icon: string;
  bgColor: string;
  iconColor: string;
  href: string;
  description?: string;
}

export default function ToolCard({ 
  name, 
  icon, 
  bgColor, 
  iconColor, 
  href, 
  description 
}: ToolCardProps) {
  return (
    <Link href={href}>
      <button 
        className="p-4 rounded-lg bg-muted/50 hover:bg-muted transition-all text-left w-full group hover:scale-[1.02] duration-200"
        data-testid={`tool-card-${name.toLowerCase().replace(/\s+/g, '-')}`}
      >
        <div className={`w-10 h-10 ${bgColor} rounded-lg flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
          <i className={`${icon} ${iconColor}`}></i>
        </div>
        <p className="font-medium text-card-foreground text-sm">{name}</p>
        {description && (
          <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
            {description}
          </p>
        )}
      </button>
    </Link>
  );
}
