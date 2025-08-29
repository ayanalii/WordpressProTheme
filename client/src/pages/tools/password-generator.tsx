import { useState } from "react";
import Sidebar from "@/components/layout/sidebar";
import TopBar from "@/components/layout/topbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";

export default function PasswordGenerator() {
  const { toast } = useToast();
  const [password, setPassword] = useState("");
  const [length, setLength] = useState(16);
  const [includeUppercase, setIncludeUppercase] = useState(true);
  const [includeLowercase, setIncludeLowercase] = useState(true);
  const [includeNumbers, setIncludeNumbers] = useState(true);
  const [includeSymbols, setIncludeSymbols] = useState(false);
  const [excludeSimilar, setExcludeSimilar] = useState(false);

  const getPasswordStrength = (pwd: string): { score: number; label: string; color: string } => {
    let score = 0;
    
    if (pwd.length >= 8) score += 1;
    if (pwd.length >= 12) score += 1;
    if (/[a-z]/.test(pwd)) score += 1;
    if (/[A-Z]/.test(pwd)) score += 1;
    if (/[0-9]/.test(pwd)) score += 1;
    if (/[^A-Za-z0-9]/.test(pwd)) score += 1;
    
    if (score <= 2) return { score, label: "Weak", color: "text-destructive" };
    if (score <= 4) return { score, label: "Medium", color: "text-chart-3" };
    return { score, label: "Strong", color: "text-accent" };
  };

  const generatePassword = () => {
    let chars = "";
    let result = "";
    
    if (includeLowercase) chars += "abcdefghijklmnopqrstuvwxyz";
    if (includeUppercase) chars += "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    if (includeNumbers) chars += "0123456789";
    if (includeSymbols) chars += "!@#$%^&*()_+-=[]{}|;:,.<>?";
    
    if (excludeSimilar) {
      chars = chars.replace(/[il1Lo0O]/g, "");
    }
    
    if (!chars) {
      toast({
        title: "Error",
        description: "Please select at least one character type.",
        variant: "destructive",
      });
      return;
    }
    
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    
    setPassword(result);
  };

  const copyToClipboard = async () => {
    if (!password) return;
    
    try {
      await navigator.clipboard.writeText(password);
      toast({
        title: "Copied!",
        description: "Password copied to clipboard.",
      });
    } catch (err) {
      toast({
        title: "Error",
        description: "Failed to copy password.",
        variant: "destructive",
      });
    }
  };

  const strength = password ? getPasswordStrength(password) : null;

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar />
      
      <main className="flex-1 overflow-auto">
        <TopBar />
        
        <div className="p-6">
          <div className="max-w-4xl mx-auto">
            <div className="mb-8">
              <Link href="/" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-4" data-testid="link-back-home">
                <i className="fas fa-arrow-left"></i>
                Back to Dashboard
              </Link>
              <h2 className="text-3xl font-bold text-foreground mb-2">Password Generator</h2>
              <p className="text-muted-foreground">Generate secure passwords with customizable options and strength analysis.</p>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Settings Panel */}
              <Card>
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold text-card-foreground mb-4">Password Settings</h3>
                  
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="length">Password Length: {length}</Label>
                      <input
                        type="range"
                        min="4"
                        max="50"
                        value={length}
                        onChange={(e) => setLength(parseInt(e.target.value))}
                        className="w-full mt-1"
                        data-testid="slider-password-length"
                      />
                      <div className="flex justify-between text-sm text-muted-foreground mt-1">
                        <span>4</span>
                        <span>50</span>
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <Checkbox
                          checked={includeUppercase}
                          onCheckedChange={(checked) => setIncludeUppercase(checked as boolean)}
                          data-testid="checkbox-uppercase"
                        />
                        <Label>Uppercase letters (A-Z)</Label>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <Checkbox
                          checked={includeLowercase}
                          onCheckedChange={(checked) => setIncludeLowercase(checked as boolean)}
                          data-testid="checkbox-lowercase"
                        />
                        <Label>Lowercase letters (a-z)</Label>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <Checkbox
                          checked={includeNumbers}
                          onCheckedChange={(checked) => setIncludeNumbers(checked as boolean)}
                          data-testid="checkbox-numbers"
                        />
                        <Label>Numbers (0-9)</Label>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <Checkbox
                          checked={includeSymbols}
                          onCheckedChange={(checked) => setIncludeSymbols(checked as boolean)}
                          data-testid="checkbox-symbols"
                        />
                        <Label>Symbols (!@#$%^&*)</Label>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <Checkbox
                          checked={excludeSimilar}
                          onCheckedChange={(checked) => setExcludeSimilar(checked as boolean)}
                          data-testid="checkbox-exclude-similar"
                        />
                        <Label>Exclude similar characters (i, l, 1, L, o, 0, O)</Label>
                      </div>
                    </div>
                    
                    <Button
                      onClick={generatePassword}
                      className="w-full"
                      data-testid="button-generate-password"
                    >
                      <i className="fas fa-key mr-2"></i>
                      Generate Password
                    </Button>
                  </div>
                </CardContent>
              </Card>
              
              {/* Result Panel */}
              <Card>
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold text-card-foreground mb-4">Generated Password</h3>
                  
                  <div className="space-y-4">
                    <div className="relative">
                      <Input
                        value={password}
                        readOnly
                        placeholder="Generated password will appear here"
                        className="pr-12 font-mono text-lg"
                        data-testid="input-generated-password"
                      />
                      {password && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="absolute right-1 top-1 h-8 w-8 p-0"
                          onClick={copyToClipboard}
                          data-testid="button-copy-password"
                        >
                          <i className="fas fa-copy text-sm"></i>
                        </Button>
                      )}
                    </div>
                    
                    {strength && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <Label>Password Strength</Label>
                          <span className={`font-semibold ${strength.color}`} data-testid="text-password-strength">
                            {strength.label}
                          </span>
                        </div>
                        <div className="w-full bg-muted rounded-full h-2">
                          <div 
                            className={`h-2 rounded-full transition-all ${
                              strength.score <= 2 ? 'bg-destructive' :
                              strength.score <= 4 ? 'bg-chart-3' : 'bg-accent'
                            }`}
                            style={{ width: `${(strength.score / 6) * 100}%` }}
                            data-testid="password-strength-bar"
                          ></div>
                        </div>
                      </div>
                    )}
                    
                    {password && (
                      <div className="space-y-2">
                        <Label>Password Details</Label>
                        <div className="text-sm text-muted-foreground space-y-1">
                          <div>Length: {password.length} characters</div>
                          <div>Contains uppercase: {/[A-Z]/.test(password) ? "Yes" : "No"}</div>
                          <div>Contains lowercase: {/[a-z]/.test(password) ? "Yes" : "No"}</div>
                          <div>Contains numbers: {/[0-9]/.test(password) ? "Yes" : "No"}</div>
                          <div>Contains symbols: {/[^A-Za-z0-9]/.test(password) ? "Yes" : "No"}</div>
                        </div>
                      </div>
                    )}
                    
                    {password && (
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          className="flex-1"
                          onClick={generatePassword}
                          data-testid="button-regenerate"
                        >
                          <i className="fas fa-redo mr-2"></i>
                          Regenerate
                        </Button>
                        <Button
                          variant="outline"
                          className="flex-1"
                          onClick={copyToClipboard}
                          data-testid="button-copy-large"
                        >
                          <i className="fas fa-copy mr-2"></i>
                          Copy
                        </Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
