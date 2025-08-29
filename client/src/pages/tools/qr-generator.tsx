import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import Sidebar from "@/components/layout/sidebar";
import TopBar from "@/components/layout/topbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Link } from "wouter";

export default function QRGenerator() {
  const { toast } = useToast();
  const [content, setContent] = useState("https://example.com");
  const [size, setSize] = useState("300x300px");
  const [format, setFormat] = useState("PNG");
  const [foregroundColor, setForegroundColor] = useState("#000000");
  const [backgroundColor, setBackgroundColor] = useState("#ffffff");
  const [errorCorrection, setErrorCorrection] = useState("Low");
  const [generatedQR, setGeneratedQR] = useState<any>(null);

  const generateQRMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/tools/qr-generator", data);
      return await response.json();
    },
    onSuccess: (data) => {
      setGeneratedQR(data);
      toast({
        title: "QR Code Generated",
        description: "Your QR code has been generated successfully!",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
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
      toast({
        title: "Error",
        description: "Failed to generate QR code. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleGenerate = () => {
    generateQRMutation.mutate({
      content,
      size,
      format,
      foregroundColor,
      backgroundColor,
      errorCorrection,
    });
  };

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar />
      
      <main className="flex-1 overflow-auto">
        <TopBar />
        
        <div className="p-6">
          <div className="max-w-6xl mx-auto">
            <div className="mb-8">
              <Link href="/" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-4" data-testid="link-back-home">
                <i className="fas fa-arrow-left"></i>
                Back to Dashboard
              </Link>
              <h2 className="text-3xl font-bold text-foreground mb-2">QR Code Generator</h2>
              <p className="text-muted-foreground">Create custom QR codes with advanced styling options.</p>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Input Panel */}
              <Card>
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold text-card-foreground mb-4">QR Code Settings</h3>
                  
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="content">Content</Label>
                      <Textarea
                        id="content"
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        placeholder="Enter URL, text, or data..."
                        className="mt-1"
                        rows={3}
                        data-testid="input-qr-content"
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="size">Size</Label>
                        <Select value={size} onValueChange={setSize}>
                          <SelectTrigger className="mt-1" data-testid="select-qr-size">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="200x200px">200x200px</SelectItem>
                            <SelectItem value="300x300px">300x300px</SelectItem>
                            <SelectItem value="400x400px">400x400px</SelectItem>
                            <SelectItem value="500x500px">500x500px</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div>
                        <Label htmlFor="format">Format</Label>
                        <Select value={format} onValueChange={setFormat}>
                          <SelectTrigger className="mt-1" data-testid="select-qr-format">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="PNG">PNG</SelectItem>
                            <SelectItem value="JPG">JPG</SelectItem>
                            <SelectItem value="SVG">SVG</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="foreground">Foreground Color</Label>
                        <div className="flex items-center gap-2 mt-1">
                          <input
                            type="color"
                            value={foregroundColor}
                            onChange={(e) => setForegroundColor(e.target.value)}
                            className="w-12 h-10 bg-input border border-border rounded-md"
                            data-testid="input-qr-foreground-color"
                          />
                          <Input
                            value={foregroundColor}
                            onChange={(e) => setForegroundColor(e.target.value)}
                            className="flex-1"
                            data-testid="input-qr-foreground-hex"
                          />
                        </div>
                      </div>
                      
                      <div>
                        <Label htmlFor="background">Background Color</Label>
                        <div className="flex items-center gap-2 mt-1">
                          <input
                            type="color"
                            value={backgroundColor}
                            onChange={(e) => setBackgroundColor(e.target.value)}
                            className="w-12 h-10 bg-input border border-border rounded-md"
                            data-testid="input-qr-background-color"
                          />
                          <Input
                            value={backgroundColor}
                            onChange={(e) => setBackgroundColor(e.target.value)}
                            className="flex-1"
                            data-testid="input-qr-background-hex"
                          />
                        </div>
                      </div>
                    </div>
                    
                    <div>
                      <Label>Error Correction Level</Label>
                      <div className="grid grid-cols-4 gap-2 mt-1">
                        {["Low", "Medium", "Quartile", "High"].map((level) => (
                          <Button
                            key={level}
                            variant={errorCorrection === level ? "default" : "secondary"}
                            size="sm"
                            onClick={() => setErrorCorrection(level)}
                            data-testid={`button-error-correction-${level.toLowerCase()}`}
                          >
                            {level}
                          </Button>
                        ))}
                      </div>
                    </div>
                    
                    <Button
                      onClick={handleGenerate}
                      disabled={generateQRMutation.isPending || !content}
                      className="w-full"
                      data-testid="button-generate-qr"
                    >
                      {generateQRMutation.isPending ? (
                        <>
                          <i className="fas fa-spinner fa-spin mr-2"></i>
                          Generating...
                        </>
                      ) : (
                        <>
                          <i className="fas fa-qrcode mr-2"></i>
                          Generate QR Code
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
              
              {/* Preview Panel */}
              <Card>
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold text-card-foreground mb-4">Preview</h3>
                  
                  <div className="flex flex-col items-center justify-center min-h-[300px] bg-muted/50 rounded-lg border-2 border-dashed border-border">
                    {generatedQR ? (
                      <div className="text-center">
                        <div className="w-48 h-48 bg-white rounded-lg flex items-center justify-center shadow-lg mb-4 mx-auto">
                          <div 
                            className="w-40 h-40"
                            style={{ 
                              backgroundColor: generatedQR.backgroundColor,
                              border: `2px solid ${generatedQR.foregroundColor}`,
                              borderRadius: '8px'
                            }}
                            data-testid="qr-code-preview"
                          >
                            {/* QR code would be rendered here */}
                            <div className="w-full h-full flex items-center justify-center text-xs text-gray-500">
                              QR Code: {generatedQR.content.substring(0, 20)}...
                            </div>
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground">QR Code generated successfully</p>
                      </div>
                    ) : (
                      <div className="text-center">
                        <i className="fas fa-qrcode text-muted-foreground text-6xl mb-4"></i>
                        <p className="text-sm text-muted-foreground">Your QR code will appear here</p>
                      </div>
                    )}
                  </div>
                  
                  {generatedQR && (
                    <div className="mt-6 space-y-3">
                      <Button className="w-full" variant="default" data-testid="button-download-qr">
                        <i className="fas fa-download mr-2"></i>
                        Download QR Code
                      </Button>
                      
                      <div className="grid grid-cols-2 gap-3">
                        <Button variant="secondary" data-testid="button-copy-link">
                          <i className="fas fa-copy mr-2"></i>
                          Copy Link
                        </Button>
                        
                        <Button variant="secondary" data-testid="button-share-qr">
                          <i className="fas fa-share mr-2"></i>
                          Share
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
