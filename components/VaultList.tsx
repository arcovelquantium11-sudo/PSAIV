import React from 'react';
import { Link } from 'react-router-dom';
import { VaultResponse } from '../lib/types';
import { Database, Clock, ArrowRight } from 'lucide-react';
import { Card, CardContent } from './ui/Card';
import { Badge } from './ui/Badge';
import { formatDate } from '../lib/utils';

interface Props {
  vaults: VaultResponse[];
}

const VaultList: React.FC<Props> = ({ vaults }) => {
  if (vaults.length === 0) {
    return (
      <div className="p-8 border border-dashed border-border rounded-lg text-center text-textMuted bg-surface/50">
        No vaults created yet. Start by creating one above.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-textMuted mb-2">
        <Database className="w-4 h-4" />
        <h3 className="text-sm font-medium uppercase tracking-wider">Your Vaults</h3>
      </div>
      <div className="grid gap-3">
        {vaults.map((v) => (
          <Link key={v.id} to={`/vault/${v.id}`} className="block group">
            <Card className="hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5 transition-all">
              <CardContent className="flex justify-between items-center p-5">
                <div className="space-y-1">
                  <div className="flex items-center gap-3">
                    <strong className="text-text group-hover:text-primary transition-colors text-lg">{v.name}</strong>
                    <Badge variant="outline" className="font-mono text-[10px] opacity-60">ID: {v.id.slice(0, 8)}</Badge>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-textMuted">
                    <Clock className="w-3 h-3" />
                    Created: {formatDate(v.created_at)}
                  </div>
                </div>
                
                <div className="text-primary opacity-0 group-hover:opacity-100 transition-opacity transform translate-x-[-10px] group-hover:translate-x-0">
                  <ArrowRight className="w-5 h-5" />
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default VaultList;