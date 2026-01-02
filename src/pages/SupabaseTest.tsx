import { useState, useEffect } from 'react';
import { Header } from '@/components/Header';
import { Sidebar } from '@/components/Sidebar';
import { CartSidebar } from '@/components/CartSidebar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { testSupabaseConnection, ConnectionTestResult } from '@/lib/supabaseTest';
import { debugSupabaseConfig } from '@/lib/supabaseDebug';
import { Loader2, CheckCircle2, XCircle, RefreshCw, Bug } from 'lucide-react';

const SupabaseTest = () => {
  const [result, setResult] = useState<ConnectionTestResult | null>(null);
  const [loading, setLoading] = useState(true);

  const [debugInfo, setDebugInfo] = useState<any>(null);

  const runTest = async () => {
    setLoading(true);
    // Run debug first
    const debug = debugSupabaseConfig();
    setDebugInfo(debug);
    
    const testResult = await testSupabaseConnection();
    setResult(testResult);
    setLoading(false);
  };

  useEffect(() => {
    runTest();
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="flex">
        <Sidebar />
        
        <main className="flex-1 overflow-x-hidden">
          <div className="container px-4 py-6 max-w-4xl">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Supabase Connection Test</CardTitle>
                    <CardDescription>
                      Check if your Supabase project is properly configured and connected
                    </CardDescription>
                  </div>
                  <Button
                    onClick={runTest}
                    disabled={loading}
                    variant="outline"
                    size="sm"
                  >
                    {loading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <RefreshCw className="h-4 w-4" />
                    )}
                    <span className="ml-2">Test Again</span>
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {loading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    <span className="ml-3 text-muted-foreground">Testing connection...</span>
                  </div>
                ) : result ? (
                  <>
                    <div className="flex items-center gap-3 p-4 rounded-lg border">
                      {result.connected ? (
                        <CheckCircle2 className="h-6 w-6 text-green-500" />
                      ) : (
                        <XCircle className="h-6 w-6 text-red-500" />
                      )}
                      <div className="flex-1">
                        <p className="font-semibold text-lg">{result.message}</p>
                        {result.details && (
                          <div className="mt-4 space-y-2 text-sm">
                            {result.details.url && (
                              <div className="flex items-center gap-2">
                                <span className="font-medium">URL:</span>
                                <code className="px-2 py-1 bg-muted rounded text-xs">
                                  {result.details.url}
                                </code>
                              </div>
                            )}
                            {result.details.hasAnonKey !== undefined && (
                              <div className="flex items-center gap-2">
                                <span className="font-medium">API Key:</span>
                                <Badge variant={result.details.hasAnonKey ? "default" : "destructive"}>
                                  {result.details.hasAnonKey ? "Configured" : "Missing"}
                                </Badge>
                              </div>
                            )}
                            {result.details.apiAccessible !== undefined && (
                              <div className="flex items-center gap-2">
                                <span className="font-medium">API Access:</span>
                                <Badge variant={result.details.apiAccessible ? "default" : "destructive"}>
                                  {result.details.apiAccessible ? "Accessible" : "Not Accessible"}
                                </Badge>
                              </div>
                            )}
                            {result.details.error && (
                              <div className="mt-2 p-3 bg-destructive/10 border border-destructive/20 rounded">
                                <span className="font-medium text-destructive">Error:</span>
                                <p className="text-destructive/80 mt-1">{result.details.error}</p>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Debug Information */}
                    {debugInfo && (
                      <div className="p-4 bg-muted rounded-lg border">
                        <div className="flex items-center gap-2 mb-2">
                          <Bug className="h-4 w-4" />
                          <h3 className="font-semibold">Debug Information:</h3>
                        </div>
                        <div className="space-y-1 text-sm font-mono">
                          <div>URL Set: <Badge variant={debugInfo.url ? "default" : "destructive"}>{debugInfo.url ? "Yes" : "No"}</Badge></div>
                          <div>Key Set: <Badge variant={debugInfo.key ? "default" : "destructive"}>{debugInfo.key ? "Yes" : "No"}</Badge></div>
                          <div>Key Format: <Badge variant={debugInfo.key?.startsWith('eyJ') ? "default" : "destructive"}>{debugInfo.key?.startsWith('eyJ') ? "Valid JWT" : "Invalid"}</Badge></div>
                          <div className="mt-2 pt-2 border-t">
                            <div className="text-xs text-muted-foreground">URL: {debugInfo.url || 'Not set'}</div>
                            <div className="text-xs text-muted-foreground">Key Preview: {debugInfo.key ? `${debugInfo.key.substring(0, 30)}...` : 'Not set'}</div>
                          </div>
                        </div>
                      </div>
                    )}

                    {!result.connected && (
                      <div className="p-4 bg-muted rounded-lg">
                        <h3 className="font-semibold mb-2">Setup Instructions:</h3>
                        <ol className="list-decimal list-inside space-y-1 text-sm text-muted-foreground">
                          <li>Create a project at <a href="https://app.supabase.com" target="_blank" rel="noopener noreferrer" className="text-primary underline">app.supabase.com</a></li>
                          <li>Go to Settings → API in your Supabase dashboard</li>
                          <li>Copy your Project URL and anon public key</li>
                          <li>Create a <code className="px-1 py-0.5 bg-background rounded">.env</code> file in the project root</li>
                          <li>Add: <code className="px-1 py-0.5 bg-background rounded">VITE_SUPABASE_URL=your-url</code></li>
                          <li>Add: <code className="px-1 py-0.5 bg-background rounded">VITE_SUPABASE_ANON_KEY=your-key</code></li>
                          <li>Restart your development server</li>
                        </ol>
                      </div>
                    )}
                  </>
                ) : null}
              </CardContent>
            </Card>
          </div>
        </main>
      </div>

      <CartSidebar />
    </div>
  );
};

export default SupabaseTest;

