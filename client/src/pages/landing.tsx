import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-background to-accent/20"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <div className="flex items-center justify-center gap-3 mb-8">
              <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center">
                <i className="fas fa-tools text-primary-foreground text-2xl"></i>
              </div>
              <div>
                <h1 className="text-4xl md:text-6xl font-bold text-foreground">
                  ProTools
                </h1>
                <p className="text-muted-foreground">Professional Edition</p>
              </div>
            </div>
            
            <h2 className="text-3xl md:text-5xl font-bold text-foreground mb-6">
              Professional Tools for Every Task
            </h2>
            
            <p className="text-xl text-muted-foreground mb-8 max-w-3xl mx-auto">
              Comprehensive multi-utility platform with advanced tools including QR generators, 
              image converters, text processors, and more. Everything you need in one place.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                size="lg" 
                className="text-lg px-8 py-4"
                onClick={() => window.location.href = '/api/login'}
                data-testid="button-login"
              >
                <i className="fas fa-sign-in-alt mr-2"></i>
                Get Started
              </Button>
              
              <Button 
                variant="outline" 
                size="lg" 
                className="text-lg px-8 py-4"
                data-testid="button-learn-more"
              >
                <i className="fas fa-info-circle mr-2"></i>
                Learn More
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-24 bg-card/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h3 className="text-3xl font-bold text-card-foreground mb-4">
              Powerful Tools at Your Fingertips
            </h3>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Access a comprehensive suite of professional tools designed to boost your productivity.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <i className="fas fa-qrcode text-primary text-xl"></i>
                </div>
                <h4 className="text-xl font-semibold text-card-foreground mb-2">QR Code Generator</h4>
                <p className="text-muted-foreground">
                  Create custom QR codes with advanced styling options, logos, and multiple formats.
                </p>
              </CardContent>
            </Card>
            
            <Card className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center mb-4">
                  <i className="fas fa-image text-accent text-xl"></i>
                </div>
                <h4 className="text-xl font-semibold text-card-foreground mb-2">Image Tools</h4>
                <p className="text-muted-foreground">
                  Convert, resize, crop, and edit images with batch processing support.
                </p>
              </CardContent>
            </Card>
            
            <Card className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-chart-3/10 rounded-lg flex items-center justify-center mb-4">
                  <i className="fas fa-font text-chart-3 text-xl"></i>
                </div>
                <h4 className="text-xl font-semibold text-card-foreground mb-2">Text Processors</h4>
                <p className="text-muted-foreground">
                  Word counters, case converters, formatters, and text analysis tools.
                </p>
              </CardContent>
            </Card>
            
            <Card className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-destructive/10 rounded-lg flex items-center justify-center mb-4">
                  <i className="fas fa-file-pdf text-destructive text-xl"></i>
                </div>
                <h4 className="text-xl font-semibold text-card-foreground mb-2">PDF Tools</h4>
                <p className="text-muted-foreground">
                  Merge, split, compress, and convert PDF files with ease.
                </p>
              </CardContent>
            </Card>
            
            <Card className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <i className="fas fa-key text-primary text-xl"></i>
                </div>
                <h4 className="text-xl font-semibold text-card-foreground mb-2">Security Tools</h4>
                <p className="text-muted-foreground">
                  Password generators, hash generators, and encryption utilities.
                </p>
              </CardContent>
            </Card>
            
            <Card className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center mb-4">
                  <i className="fas fa-palette text-accent text-xl"></i>
                </div>
                <h4 className="text-xl font-semibold text-card-foreground mb-2">Color Tools</h4>
                <p className="text-muted-foreground">
                  Palette generators, color pickers, and format converters.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="py-24 bg-primary/5">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h3 className="text-3xl font-bold text-foreground mb-4">
            Ready to Boost Your Productivity?
          </h3>
          <p className="text-muted-foreground text-lg mb-8">
            Join thousands of professionals who trust ProTools for their daily tasks.
          </p>
          <Button 
            size="lg" 
            className="text-lg px-8 py-4"
            onClick={() => window.location.href = '/api/login'}
            data-testid="button-get-started-footer"
          >
            <i className="fas fa-rocket mr-2"></i>
            Get Started Now
          </Button>
        </div>
      </div>
    </div>
  );
}
