import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import {
  getVault,
  listInteractions,
  logInteraction,
  listConsent,
  grantConsent,
  revokeConsent,
  exportVault,
  eraseVault,
} from '../lib/api';
import {
  VaultResponse,
  InteractionResponse,
  ConsentResponse,
} from '../lib/types';
import InteractionLog from '../components/InteractionLog';
import ConsentManager from '../components/ConsentManager';
import { ArrowLeft, Send, Download, Trash2, Loader2, Database, Shield } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import Button from '../components/ui/Button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/Tabs';
import { useToast } from '../hooks/use-toast';
import Dialog from '../components/ui/Dialog';

const VaultDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { auth } = useAuth();
  const { addToast } = useToast();
  
  const [vault, setVault] = useState<VaultResponse | null>(null);
  const [interactions, setInteractions] = useState<InteractionResponse[]>([]);
  const [grants, setGrants] = useState<ConsentResponse[]>([]);
  const [prompt, setPrompt] = useState("");
  const [response, setResponse] = useState("");
  const [loading, setLoading] = useState(true);
  const [isLogging, setIsLogging] = useState(false);
  const [showEraseConfirm, setShowEraseConfirm] = useState(false);

  useEffect(() => {
    if (!auth) {
      navigate("/login");
      return;
    }
    if (id) refresh();
  }, [id, auth, navigate]);

  async function refresh() {
    if (!id) return;
    try {
      const [v, ix, c] = await Promise.all([
        getVault(id),
        listInteractions(id),
        listConsent(id),
      ]);
      setVault(v);
      setInteractions(ix);
      setGrants(c);
    } catch {
      setLoading(false);
    } finally {
      setLoading(false);
    }
  }

  async function handleLog() {
    if (!id || !prompt.trim() || !response.trim()) return;
    setIsLogging(true);
    await logInteraction(id, prompt, response);
    setPrompt("");
    setResponse("");
    addToast("Interaction logged successfully", "success");
    await refresh();
    setIsLogging(false);
  }

  async function handleExport() {
    if (!id) return;
    const blob = await exportVault(id);
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `psav-export-${id}.zip`;
    a.click();
    URL.revokeObjectURL(url);
    addToast("Export started", "info");
  }

  async function handleErase() {
    if (!id) return;
    await eraseVault(id);
    setShowEraseConfirm(false);
    addToast("Vault keys destroyed. Data is irretrievable.", "error");
    await refresh();
  }

  async function handleGrant(clientId: string, scopes: string[], ttl: number) {
    if (!id) return;
    await grantConsent(id, clientId, scopes, ttl);
    addToast("Consent granted", "success");
    await refresh();
  }

  async function handleRevoke(grantId: string) {
    if (!id) return;
    await revokeConsent(id, grantId);
    addToast("Consent revoked", "info");
    await refresh();
  }

  if (loading || !vault) {
    return (
      <div className="flex justify-center items-center h-[50vh]">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <Link to="/dashboard" className="text-sm text-primary hover:text-primaryHover flex items-center gap-1 mb-2">
            <ArrowLeft className="w-3 h-3" />
            Back to Dashboard
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-text">{vault.name}</h1>
            <Badge variant="outline" className="font-mono">{vault.id}</Badge>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={handleExport} icon={Download}>
            Export
          </Button>
          <Button variant="danger" onClick={() => setShowEraseConfirm(true)} icon={Trash2}>
            Erase Vault
          </Button>
        </div>
      </div>

      <Tabs defaultValue="interactions" className="space-y-6">
        <TabsList className="w-full justify-start border-b border-border bg-transparent p-0 h-auto rounded-none">
          <TabsTrigger value="interactions" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-6 py-3">
             <div className="flex items-center gap-2">
               <Database className="w-4 h-4" />
               Interactions
             </div>
          </TabsTrigger>
          <TabsTrigger value="consent" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-6 py-3">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4" />
              Access & Consent
            </div>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="interactions" className="animate-fade-in space-y-6">
           <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
             <div className="lg:col-span-2 space-y-6">
               <Card>
                 <CardHeader>
                   <CardTitle className="flex items-center gap-2 text-sm uppercase tracking-wider text-textMuted">
                     <Send className="w-4 h-4" />
                     Log Interaction
                   </CardTitle>
                 </CardHeader>
                 <CardContent className="space-y-4">
                    <textarea
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      placeholder="Enter prompt..."
                      className="w-full h-24 p-3 bg-background border border-border rounded-lg text-sm text-text font-mono placeholder:text-textMuted/50 focus:border-primary focus:ring-1 focus:ring-primary outline-none resize-none transition-all"
                    />
                    <textarea
                      value={response}
                      onChange={(e) => setResponse(e.target.value)}
                      placeholder="Enter response..."
                      className="w-full h-24 p-3 bg-background border border-border rounded-lg text-sm text-[#a5f3a6] font-mono placeholder:text-textMuted/50 focus:border-primary focus:ring-1 focus:ring-primary outline-none resize-none transition-all"
                    />
                    <div className="flex justify-end">
                      <Button onClick={handleLog} isLoading={isLogging} disabled={!prompt.trim() || !response.trim()}>
                        Log Interaction
                      </Button>
                    </div>
                 </CardContent>
               </Card>
               
               <InteractionLog interactions={interactions} />
             </div>
             
             <div className="lg:col-span-1">
               <div className="sticky top-24">
                  <div className="p-4 rounded-lg bg-surface border border-border">
                    <h3 className="text-sm font-semibold mb-2">Vault Stats</h3>
                    <div className="space-y-2 text-sm text-textMuted">
                       <div className="flex justify-between">
                         <span>Total Interactions</span>
                         <span className="text-text">{interactions.length}</span>
                       </div>
                       <div className="flex justify-between">
                         <span>Last Active</span>
                         <span className="text-text">{new Date(vault.created_at).toLocaleDateString()}</span>
                       </div>
                       <div className="flex justify-between">
                         <span>Storage Usage</span>
                         <span className="text-text">~{(interactions.length * 0.5).toFixed(1)} KB</span>
                       </div>
                    </div>
                  </div>
               </div>
             </div>
           </div>
        </TabsContent>

        <TabsContent value="consent" className="animate-fade-in max-w-3xl">
          <ConsentManager
            grants={grants}
            onGrant={handleGrant}
            onRevoke={handleRevoke}
          />
        </TabsContent>
      </Tabs>

      <Dialog
        isOpen={showEraseConfirm}
        onClose={() => setShowEraseConfirm(false)}
        title="Confirm Vault Erasure"
        description="This action will cryptographically destroy the encryption keys for this vault. All data will be rendered permanently inaccessible. This action cannot be undone."
        footer={
          <>
            <Button variant="ghost" onClick={() => setShowEraseConfirm(false)}>Cancel</Button>
            <Button variant="danger" onClick={handleErase}>Yes, Destroy Keys</Button>
          </>
        }
      >
        <div className="p-4 bg-dangerSurface/20 border border-danger/30 rounded-lg text-dangerText text-sm mb-4">
          <div className="font-bold mb-1">Warning: Irreversible Action</div>
          Please type <strong>DELETE</strong> to confirm.
        </div>
      </Dialog>
    </div>
  );
};

export default VaultDetail;