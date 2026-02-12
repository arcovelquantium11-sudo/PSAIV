import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import {
  listVaults,
  createVault,
  listAuditLog,
  verifyAudit,
  createCheckpoint,
} from '../lib/api';
import {
  VaultResponse,
  AuditEntry,
  AuditVerifyResult,
} from '../lib/types';
import VaultList from '../components/VaultList';
import AuditViewer from '../components/AuditViewer';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Plus, CheckCircle2, ShieldAlert, FileCheck, RefreshCw, Loader2 } from 'lucide-react';
import { useToast } from '../hooks/use-toast';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { auth, clearAuth } = useAuth();
  const { addToast } = useToast();
  
  const [vaults, setVaults] = useState<VaultResponse[]>([]);
  const [auditEntries, setAuditEntries] = useState<AuditEntry[]>([]);
  const [verifyResult, setVerifyResult] = useState<AuditVerifyResult | null>(null);
  const [newVaultName, setNewVaultName] = useState("");
  const [loading, setLoading] = useState(true);
  const [isVerifying, setIsVerifying] = useState(false);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (!auth) {
      navigate("/login");
      return;
    }
    refresh();
  }, [auth, navigate]);

  async function refresh() {
    try {
      const [v, a] = await Promise.all([listVaults(), listAuditLog(20)]);
      setVaults(v);
      setAuditEntries(a);
    } catch {
      clearAuth();
      navigate("/login");
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateVault() {
    if (!newVaultName.trim()) return;
    setCreating(true);
    try {
      await createVault(newVaultName.trim());
      setNewVaultName("");
      addToast("Vault created successfully", "success");
      await refresh();
    } catch (e) {
      addToast("Failed to create vault", "error");
    } finally {
      setCreating(false);
    }
  }

  async function handleVerify() {
    setIsVerifying(true);
    const r = await verifyAudit();
    setVerifyResult(r);
    setIsVerifying(false);
    if (r.valid) {
      addToast("Audit chain verified successfully", "success");
    } else {
      addToast("Audit chain verification failed", "error");
    }
  }

  async function handleCheckpoint() {
    await createCheckpoint();
    await refresh();
    addToast("New checkpoint created", "info");
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[50vh]">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Create Vault Section */}
      <Card>
        <CardContent className="p-6">
          <h2 className="text-sm font-semibold uppercase text-textMuted mb-4 tracking-wider">Quick Actions</h2>
          <div className="flex gap-4 items-end">
            <div className="flex-1">
               <Input
                 placeholder="New Vault Name..."
                 value={newVaultName}
                 onChange={(e) => setNewVaultName(e.target.value)}
                 onKeyDown={(e) => e.key === "Enter" && handleCreateVault()}
               />
            </div>
            <Button
              onClick={handleCreateVault}
              isLoading={creating}
              icon={Plus}
            >
              Create Vault
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        
        {/* Left Col: Vaults */}
        <div className="xl:col-span-2">
          <VaultList vaults={vaults} />
        </div>

        {/* Right Col: Audit */}
        <div className="space-y-6">
          <Card className="h-full border-border/60">
            <CardHeader className="flex flex-row items-center justify-between py-4">
              <div className="flex items-center gap-2 text-textMuted">
                <FileCheck className="w-4 h-4" />
                <h3 className="text-sm font-semibold uppercase tracking-wider">Audit Chain</h3>
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" onClick={handleCheckpoint} title="Checkpoint">
                  <RefreshCw className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="sm" onClick={handleVerify} isLoading={isVerifying} title="Verify">
                  <ShieldAlert className="w-4 h-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              {verifyResult && (
                <div className={`mb-4 p-4 rounded-lg border flex items-start gap-3 text-xs animate-fade-in ${verifyResult.valid ? 'bg-green-900/10 border-green-900/30 text-green-400' : 'bg-red-900/10 border-red-900/30 text-red-400'}`}>
                  {verifyResult.valid ? <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" /> : <ShieldAlert className="w-4 h-4 mt-0.5 shrink-0" />}
                  <div>
                    <strong className="block mb-1">{verifyResult.valid ? "Cryptographic Integrity Verified" : "Integrity Check Failed"}</strong>
                    <ul className="space-y-1 opacity-80">
                      <li>Entries Checked: {verifyResult.entries_checked}</li>
                      <li>Checkpoints Verified: {verifyResult.checkpoints_verified}</li>
                    </ul>
                    {verifyResult.errors.length > 0 && (
                       <div className="mt-2 text-red-300">Errors found: {verifyResult.errors.length}</div>
                    )}
                  </div>
                </div>
              )}

              <AuditViewer entries={auditEntries} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;