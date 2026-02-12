import React, { useState } from 'react';
import { ConsentResponse } from '../lib/types';
import { ShieldCheck, Plus, X, AlertTriangle } from 'lucide-react';

interface Props {
  grants: ConsentResponse[];
  onGrant: (clientId: string, scopes: string[], ttl: number) => Promise<void>;
  onRevoke: (grantId: string) => Promise<void>;
}

const AVAILABLE_SCOPES = [
  "read:memory",
  "write:memory",
  "export:memory",
  "read:profile",
];

const ConsentManager: React.FC<Props> = ({ grants, onGrant, onRevoke }) => {
  const [clientId, setClientId] = useState("");
  const [scopes, setScopes] = useState<string[]>([]);
  const [ttlHours, setTtlHours] = useState(1);
  const [isGranting, setIsGranting] = useState(false);

  function toggleScope(s: string) {
    setScopes((prev) =>
      prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]
    );
  }

  async function handleGrant() {
    if (!clientId.trim() || scopes.length === 0) return;
    setIsGranting(true);
    await onGrant(clientId.trim(), scopes, ttlHours * 3600);
    setClientId("");
    setScopes([]);
    setIsGranting(false);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-textMuted mb-2">
        <ShieldCheck className="w-4 h-4" />
        <h3 className="text-sm font-medium uppercase tracking-wider">Consent Management</h3>
      </div>

      {/* Grant Form */}
      <div className="p-5 bg-surface border border-border rounded-lg shadow-sm">
        <h4 className="text-xs font-semibold uppercase text-textMuted mb-4">New Grant</h4>
        <div className="space-y-4">
          <div>
            <label className="block text-xs text-textMuted mb-1.5">Client / Agent ID</label>
            <input
              type="text"
              value={clientId}
              onChange={(e) => setClientId(e.target.value)}
              placeholder="e.g. chatgpt-plugin-v1"
              className="w-full px-3 py-2 bg-background border border-border rounded text-sm text-text focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all placeholder:text-textMuted/50"
            />
          </div>
          
          <div>
            <label className="block text-xs text-textMuted mb-1.5">Authorized Scopes</label>
            <div className="flex flex-wrap gap-2">
              {AVAILABLE_SCOPES.map((s) => {
                const isActive = scopes.includes(s);
                return (
                  <button
                    key={s}
                    onClick={() => toggleScope(s)}
                    className={`
                      px-3 py-1.5 text-xs rounded border transition-all
                      ${isActive 
                        ? 'bg-primary/20 border-primary text-primary font-medium' 
                        : 'bg-background border-border text-textMuted hover:border-textMuted'}
                    `}
                  >
                    {s}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="flex justify-between mb-1.5">
              <label className="text-xs text-textMuted">Time To Live (TTL)</label>
              <span className="text-xs font-mono text-primary">{ttlHours} hour{ttlHours > 1 ? 's' : ''}</span>
            </div>
            <input
              type="range"
              min={1}
              max={72}
              value={ttlHours}
              onChange={(e) => setTtlHours(parseInt(e.target.value))}
              className="w-full accent-primary h-1.5 bg-background rounded-lg appearance-none cursor-pointer"
            />
          </div>

          <button
            onClick={handleGrant}
            disabled={!clientId || scopes.length === 0 || isGranting}
            className="w-full py-2 bg-primary hover:bg-primaryHover text-white rounded text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" />
            {isGranting ? 'Authorizing...' : 'Grant Access'}
          </button>
        </div>
      </div>

      {/* Active Grants List */}
      <div className="space-y-3">
        {grants.length === 0 && (
          <p className="text-textMuted text-sm text-center py-4 italic">No active consent grants found.</p>
        )}
        {grants.map((g) => {
          const isActive = !g.revoked_at && new Date(g.expires_at) > new Date();
          return (
            <div
              key={g.id}
              className={`
                p-4 border rounded-lg transition-all
                ${isActive ? 'bg-surface border-border' : 'bg-surface/30 border-border/50 opacity-60'}
              `}
            >
              <div className="flex justify-between items-start">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <strong className="text-text text-sm">{g.client_id}</strong>
                    {!isActive && (
                      <span className="px-1.5 py-0.5 bg-dangerSurface text-dangerText text-[10px] rounded border border-danger/30 uppercase font-bold">
                        Inactive
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {g.scopes.map(s => (
                      <span key={s} className="px-1.5 py-0.5 bg-background border border-border rounded text-[10px] text-textMuted font-mono">
                        {s}
                      </span>
                    ))}
                  </div>
                  <div className="text-[10px] text-textMuted mt-3 flex items-center gap-3">
                    <span>Expires: {new Date(g.expires_at).toLocaleString()}</span>
                    {g.revoked_at && <span className="text-dangerText">Revoked: {new Date(g.revoked_at).toLocaleString()}</span>}
                  </div>
                </div>
                
                {isActive && (
                  <button
                    onClick={() => onRevoke(g.id)}
                    className="px-2 py-1 bg-dangerSurface hover:bg-danger/30 text-dangerText border border-danger/30 rounded text-xs transition-colors flex items-center gap-1"
                  >
                    <AlertTriangle className="w-3 h-3" />
                    Revoke
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ConsentManager;