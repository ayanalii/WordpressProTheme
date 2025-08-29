import { useState, useCallback } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import Sidebar from "@/components/layout/sidebar";
import TopBar from "@/components/layout/topbar";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Link } from "wouter";

interface FileItem {
  id: string;
  file: File;
  status: 'ready' | 'processing' | 'completed' | 'error';
  progress: number;
  result?: string;
}

export default function ImageConverter() {
  const { toast } = useToast();
  const [files, setFiles] = useState<FileItem[]>([]);
  const [outputFormat, setOutputFormat] = useState("WebP");
  const [quality, setQuality] = useState(85);
  const [width, setWidth] = useState("");
  const [height, setHeight] = useState("");
  const [maintainAspectRatio, setMaintainAspectRatio] = useState(true);

  const uploadMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const response = await apiRequest("POST", "/api/upload", formData);
      return await response.json();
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
        description: "Failed to upload file. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleFileSelect = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(event.target.files || []);
    const newFiles: FileItem[] = selectedFiles.map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      file,
      status: 'ready',
      progress: 0,
    }));
    
    setFiles(prev => [...prev, ...newFiles]);
  }, []);

  const handleDrop = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    const droppedFiles = Array.from(event.dataTransfer.files);
    const newFiles: FileItem[] = droppedFiles.map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      file,
      status: 'ready',
      progress: 0,
    }));
    
    setFiles(prev => [...prev, ...newFiles]);
  }, []);

  const handleDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
  }, []);

  const removeFile = (id: string) => {
    setFiles(prev => prev.filter(file => file.id !== id));
  };

  const startConversion = () => {
    // Simulate conversion process
    const readyFiles = files.filter(f => f.status === 'ready');
    
    readyFiles.forEach((file, index) => {
      setTimeout(() => {
        setFiles(prev => prev.map(f => 
          f.id === file.id ? { ...f, status: 'processing' as const } : f
        ));
        
        // Simulate progress
        let progress = 0;
        const progressInterval = setInterval(() => {
          progress += 10;
          setFiles(prev => prev.map(f => 
            f.id === file.id ? { ...f, progress } : f
          ));
          
          if (progress >= 100) {
            clearInterval(progressInterval);
            setFiles(prev => prev.map(f => 
              f.id === file.id ? { 
                ...f, 
                status: 'completed' as const, 
                result: `converted-${file.file.name.split('.')[0]}.${outputFormat.toLowerCase()}`
              } : f
            ));
          }
        }, 200);
      }, index * 500);
    });
  };

  const clearAll = () => {
    setFiles([]);
  };

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar />
      
      <main className="flex-1 overflow-auto">
        <TopBar />
        
        <div className="p-6">
          <div className="max-w-7xl mx-auto">
            <div className="mb-8">
              <Link href="/" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-4" data-testid="link-back-home">
                <i className="fas fa-arrow-left"></i>
                Back to Dashboard
              </Link>
              <h2 className="text-3xl font-bold text-foreground mb-2">Advanced Image Converter</h2>
              <p className="text-muted-foreground">Convert images to multiple formats with batch processing support.</p>
            </div>
            
            {/* Upload Area */}
            <Card className="mb-6">
              <CardContent className="p-6">
                <div 
                  className="border-2 border-dashed border-border rounded-lg p-8 text-center"
                  onDrop={handleDrop}
                  onDragOver={handleDragOver}
                  data-testid="drop-zone"
                >
                  <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <i className="fas fa-cloud-upload-alt text-primary text-2xl"></i>
                  </div>
                  <h3 className="text-lg font-semibold text-card-foreground mb-2">Upload Images</h3>
                  <p className="text-muted-foreground mb-4">Drag and drop your images here, or click to browse</p>
                  <label>
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleFileSelect}
                      className="hidden"
                      data-testid="input-file-upload"
                    />
                    <Button variant="default" className="cursor-pointer" data-testid="button-choose-files">
                      <i className="fas fa-folder-open mr-2"></i>
                      Choose Files
                    </Button>
                  </label>
                  <p className="text-sm text-muted-foreground mt-2">Supported formats: JPG, PNG, GIF, WebP, BMP, TIFF</p>
                </div>
              </CardContent>
            </Card>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Conversion Settings */}
              <Card>
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold text-card-foreground mb-4">Conversion Settings</h3>
                  
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="output-format">Output Format</Label>
                      <Select value={outputFormat} onValueChange={setOutputFormat}>
                        <SelectTrigger className="mt-1" data-testid="select-output-format">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="WebP">WebP</SelectItem>
                          <SelectItem value="JPEG">JPEG</SelectItem>
                          <SelectItem value="PNG">PNG</SelectItem>
                          <SelectItem value="GIF">GIF</SelectItem>
                          <SelectItem value="BMP">BMP</SelectItem>
                          <SelectItem value="TIFF">TIFF</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div>
                      <Label htmlFor="quality">Quality: {quality}%</Label>
                      <input
                        type="range"
                        min="10"
                        max="100"
                        value={quality}
                        onChange={(e) => setQuality(parseInt(e.target.value))}
                        className="w-full mt-1"
                        data-testid="slider-quality"
                      />
                    </div>
                    
                    <div>
                      <Label>Resize Options</Label>
                      <div className="grid grid-cols-2 gap-2 mt-1">
                        <Input
                          type="number"
                          placeholder="Width"
                          value={width}
                          onChange={(e) => setWidth(e.target.value)}
                          data-testid="input-width"
                        />
                        <Input
                          type="number"
                          placeholder="Height"
                          value={height}
                          onChange={(e) => setHeight(e.target.value)}
                          data-testid="input-height"
                        />
                      </div>
                      <div className="flex items-center gap-2 mt-2">
                        <Checkbox
                          checked={maintainAspectRatio}
                          onCheckedChange={(checked) => setMaintainAspectRatio(checked as boolean)}
                          data-testid="checkbox-aspect-ratio"
                        />
                        <Label className="text-sm">Maintain aspect ratio</Label>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              {/* File Queue */}
              <div className="lg:col-span-2">
                <Card>
                  <CardContent className="p-6">
                    <h3 className="text-lg font-semibold text-card-foreground mb-4">File Queue</h3>
                    
                    {files.length === 0 ? (
                      <div className="text-center py-8">
                        <i className="fas fa-images text-muted-foreground text-4xl mb-4"></i>
                        <p className="text-muted-foreground">No files selected</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {files.map((fileItem) => (
                          <div key={fileItem.id} className="flex items-center gap-4 p-4 bg-muted/50 rounded-lg" data-testid={`file-item-${fileItem.id}`}>
                            <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                              <i className="fas fa-image text-primary"></i>
                            </div>
                            <div className="flex-1">
                              <p className="font-medium text-card-foreground">{fileItem.file.name}</p>
                              <p className="text-sm text-muted-foreground">
                                {(fileItem.file.size / 1024 / 1024).toFixed(1)} MB
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              {fileItem.status === 'ready' && (
                                <span className="text-sm text-accent">Ready</span>
                              )}
                              {fileItem.status === 'processing' && (
                                <>
                                  <div className="w-16 h-2 bg-muted rounded-full overflow-hidden">
                                    <div 
                                      className="h-full bg-primary transition-all"
                                      style={{ width: `${fileItem.progress}%` }}
                                    ></div>
                                  </div>
                                  <span className="text-sm text-muted-foreground">{fileItem.progress}%</span>
                                </>
                              )}
                              {fileItem.status === 'completed' && (
                                <>
                                  <Button size="sm" variant="outline" data-testid={`button-download-${fileItem.id}`}>
                                    <i className="fas fa-download"></i>
                                  </Button>
                                  <span className="text-sm text-chart-3">Completed</span>
                                </>
                              )}
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => removeFile(fileItem.id)}
                                data-testid={`button-remove-${fileItem.id}`}
                              >
                                <i className="fas fa-times text-muted-foreground"></i>
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                    
                    {files.length > 0 && (
                      <div className="flex items-center justify-between mt-6 pt-4 border-t border-border">
                        <div className="text-sm text-muted-foreground">
                          {files.length} files • {files.filter(f => f.status === 'completed').length} completed • {files.filter(f => f.status === 'processing').length} in progress
                        </div>
                        <div className="flex gap-2">
                          <Button variant="secondary" onClick={clearAll} data-testid="button-clear-all">
                            Clear All
                          </Button>
                          <Button 
                            onClick={startConversion}
                            disabled={files.filter(f => f.status === 'ready').length === 0}
                            data-testid="button-start-conversion"
                          >
                            <i className="fas fa-play mr-2"></i>
                            Start Conversion
                          </Button>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
