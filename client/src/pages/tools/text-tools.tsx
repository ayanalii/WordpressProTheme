import { useState } from "react";
import Sidebar from "@/components/layout/sidebar";
import TopBar from "@/components/layout/topbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";

export default function TextTools() {
  const { toast } = useToast();
  const [text, setText] = useState("");
  const [result, setResult] = useState("");

  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
  const charCount = text.length;
  const charCountNoSpaces = text.replace(/\s/g, "").length;
  const lineCount = text.split('\n').length;

  const convertCase = (type: string) => {
    let converted = "";
    
    switch (type) {
      case "uppercase":
        converted = text.toUpperCase();
        break;
      case "lowercase":
        converted = text.toLowerCase();
        break;
      case "title":
        converted = text.replace(/\w\S*/g, (txt) => 
          txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase()
        );
        break;
      case "sentence":
        converted = text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
        break;
      case "camel":
        converted = text.replace(/(?:^\w|[A-Z]|\b\w)/g, (word, index) => 
          index === 0 ? word.toLowerCase() : word.toUpperCase()
        ).replace(/\s+/g, '');
        break;
      case "pascal":
        converted = text.replace(/(?:^\w|[A-Z]|\b\w)/g, (word) => 
          word.toUpperCase()
        ).replace(/\s+/g, '');
        break;
      case "kebab":
        converted = text.toLowerCase().replace(/\s+/g, '-');
        break;
      case "snake":
        converted = text.toLowerCase().replace(/\s+/g, '_');
        break;
      default:
        converted = text;
    }
    
    setResult(converted);
  };

  const formatText = (type: string) => {
    let formatted = "";
    
    switch (type) {
      case "remove-spaces":
        formatted = text.replace(/\s+/g, '');
        break;
      case "remove-line-breaks":
        formatted = text.replace(/\n/g, ' ').replace(/\s+/g, ' ');
        break;
      case "remove-extra-spaces":
        formatted = text.replace(/\s+/g, ' ').trim();
        break;
      case "add-line-numbers":
        formatted = text.split('\n').map((line, index) => 
          `${index + 1}. ${line}`
        ).join('\n');
        break;
      case "reverse":
        formatted = text.split('').reverse().join('');
        break;
      case "sort-lines":
        formatted = text.split('\n').sort().join('\n');
        break;
      default:
        formatted = text;
    }
    
    setResult(formatted);
  };

  const analyzeText = () => {
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0).length;
    const paragraphs = text.split(/\n\s*\n/).filter(p => p.trim().length > 0).length;
    const avgWordsPerSentence = sentences > 0 ? (wordCount / sentences).toFixed(1) : 0;
    const readingTime = Math.ceil(wordCount / 200); // Assuming 200 words per minute
    
    const analysisResult = `
Text Analysis Results:
===================
Words: ${wordCount}
Characters (with spaces): ${charCount}
Characters (without spaces): ${charCountNoSpaces}
Lines: ${lineCount}
Sentences: ${sentences}
Paragraphs: ${paragraphs}
Average words per sentence: ${avgWordsPerSentence}
Estimated reading time: ${readingTime} minute(s)

Most common words:
${getMostCommonWords(text, 5)}
    `.trim();
    
    setResult(analysisResult);
  };

  const getMostCommonWords = (text: string, count: number): string => {
    const words = text.toLowerCase()
      .replace(/[^\w\s]/g, '')
      .split(/\s+/)
      .filter(word => word.length > 2);
    
    const frequency: { [key: string]: number } = {};
    words.forEach(word => {
      frequency[word] = (frequency[word] || 0) + 1;
    });
    
    return Object.entries(frequency)
      .sort(([,a], [,b]) => b - a)
      .slice(0, count)
      .map(([word, freq], index) => `${index + 1}. ${word} (${freq})`)
      .join('\n');
  };

  const copyResult = async () => {
    if (!result) return;
    
    try {
      await navigator.clipboard.writeText(result);
      toast({
        title: "Copied!",
        description: "Result copied to clipboard.",
      });
    } catch (err) {
      toast({
        title: "Error",
        description: "Failed to copy result.",
        variant: "destructive",
      });
    }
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
              <h2 className="text-3xl font-bold text-foreground mb-2">Text Tools</h2>
              <p className="text-muted-foreground">Comprehensive text processing tools for formatting, analysis, and conversion.</p>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Input Panel */}
              <Card>
                <CardContent className="p-6">
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="input-text">Input Text</Label>
                      <Textarea
                        id="input-text"
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        placeholder="Enter your text here..."
                        className="mt-1 min-h-[300px] font-mono"
                        data-testid="textarea-input"
                      />
                    </div>
                    
                    {/* Text Statistics */}
                    <div className="grid grid-cols-2 gap-4 p-4 bg-muted/50 rounded-lg">
                      <div>
                        <p className="text-sm text-muted-foreground">Words</p>
                        <p className="text-lg font-semibold text-card-foreground" data-testid="stat-words">{wordCount}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Characters</p>
                        <p className="text-lg font-semibold text-card-foreground" data-testid="stat-characters">{charCount}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">No Spaces</p>
                        <p className="text-lg font-semibold text-card-foreground" data-testid="stat-no-spaces">{charCountNoSpaces}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Lines</p>
                        <p className="text-lg font-semibold text-card-foreground" data-testid="stat-lines">{lineCount}</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              {/* Tools Panel */}
              <Card>
                <CardContent className="p-6">
                  <Tabs defaultValue="case" className="w-full">
                    <TabsList className="grid w-full grid-cols-3">
                      <TabsTrigger value="case" data-testid="tab-case">Case</TabsTrigger>
                      <TabsTrigger value="format" data-testid="tab-format">Format</TabsTrigger>
                      <TabsTrigger value="analyze" data-testid="tab-analyze">Analyze</TabsTrigger>
                    </TabsList>
                    
                    <TabsContent value="case" className="space-y-4">
                      <div className="grid grid-cols-2 gap-2">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => convertCase("uppercase")}
                          data-testid="button-uppercase"
                        >
                          UPPERCASE
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => convertCase("lowercase")}
                          data-testid="button-lowercase"
                        >
                          lowercase
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => convertCase("title")}
                          data-testid="button-title"
                        >
                          Title Case
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => convertCase("sentence")}
                          data-testid="button-sentence"
                        >
                          Sentence case
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => convertCase("camel")}
                          data-testid="button-camel"
                        >
                          camelCase
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => convertCase("pascal")}
                          data-testid="button-pascal"
                        >
                          PascalCase
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => convertCase("kebab")}
                          data-testid="button-kebab"
                        >
                          kebab-case
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => convertCase("snake")}
                          data-testid="button-snake"
                        >
                          snake_case
                        </Button>
                      </div>
                    </TabsContent>
                    
                    <TabsContent value="format" className="space-y-4">
                      <div className="grid grid-cols-1 gap-2">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => formatText("remove-spaces")}
                          data-testid="button-remove-spaces"
                        >
                          Remove All Spaces
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => formatText("remove-line-breaks")}
                          data-testid="button-remove-line-breaks"
                        >
                          Remove Line Breaks
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => formatText("remove-extra-spaces")}
                          data-testid="button-remove-extra-spaces"
                        >
                          Remove Extra Spaces
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => formatText("add-line-numbers")}
                          data-testid="button-add-line-numbers"
                        >
                          Add Line Numbers
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => formatText("reverse")}
                          data-testid="button-reverse"
                        >
                          Reverse Text
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => formatText("sort-lines")}
                          data-testid="button-sort-lines"
                        >
                          Sort Lines
                        </Button>
                      </div>
                    </TabsContent>
                    
                    <TabsContent value="analyze" className="space-y-4">
                      <Button 
                        variant="outline" 
                        className="w-full"
                        onClick={analyzeText}
                        data-testid="button-analyze-text"
                      >
                        <i className="fas fa-chart-bar mr-2"></i>
                        Analyze Text
                      </Button>
                    </TabsContent>
                  </Tabs>
                  
                  <div className="mt-6">
                    <Label htmlFor="result-text">Result</Label>
                    <div className="relative">
                      <Textarea
                        id="result-text"
                        value={result}
                        readOnly
                        placeholder="Results will appear here..."
                        className="mt-1 min-h-[200px] font-mono"
                        data-testid="textarea-result"
                      />
                      {result && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="absolute right-2 top-2 h-8 w-8 p-0"
                          onClick={copyResult}
                          data-testid="button-copy-result"
                        >
                          <i className="fas fa-copy text-sm"></i>
                        </Button>
                      )}
                    </div>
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
