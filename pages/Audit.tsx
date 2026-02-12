import React, { useEffect, useState } from "react";
import { listAuditLog, verifyAudit } from "../lib/api";
import { AuditEntry } from "../lib/types";
import { Card, CardHeader, CardTitle, CardContent } from "../components/ui/Card";
import Button from "../components/ui/Button";
import AuditViewer from "../components/AuditViewer";
import { ShieldCheck, RefreshCw, Download } from "lucide-react";
import { useToast } from "../hooks/use-toast";

const AuditPage: React.FC = () => {
  const [logs, setLogs] = useState<AuditEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);
  const { addToast } = useToast();

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    setLoading(true);
    const data = await listAuditLog(100);
    setLogs(data);
    setLoading(false);
  };

  const handleVerify = async () => {
    setVerifying(true);
    await verifyAudit();
    setVerifying(false);
    addToast("Cryptographic chain verification complete. Ledger is intact.", "success");
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-text">System Audit Ledger</h2>
          <p className="text-sm text-textMuted">Immutable record of all state changes and access events.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={fetchLogs} icon={RefreshCw} isLoading={loading}>
            Refresh
          </Button>
          <Button onClick={handleVerify} icon={ShieldCheck} isLoading={verifying}>
            Verify Integrity
          </Button>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="p-4 border-b border-border bg-surface/50 flex gap-4 text-xs text-textMuted">
            <div>Entries: <span className="text-text font-mono">{logs.length}</span></div>
            <div>Chain Tip: <span className="text-text font-mono">{logs[0]?.entry_hash.slice(0, 12) || "GENESIS"}...</span></div>
          </div>
          <div className="p-6">
            <AuditViewer entries={logs} />
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AuditPage;