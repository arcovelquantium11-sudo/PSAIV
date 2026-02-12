import React from 'react';
import { AuditEntry } from '../lib/types';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/Table';
import { Badge } from './ui/Badge';
import { formatDate } from '../lib/utils';

interface Props {
  entries: AuditEntry[];
}

const AuditViewer: React.FC<Props> = ({ entries }) => {
  if (entries.length === 0) {
    return (
      <div className="text-textMuted text-sm italic py-8 text-center border border-dashed border-border rounded-lg">
        No audit entries found.
      </div>
    );
  }

  const getActionBadge = (action: string) => {
    if (action.includes('created')) return <Badge variant="success">{action}</Badge>;
    if (action.includes('logged')) return <Badge variant="default">{action}</Badge>;
    if (action.includes('revoked') || action.includes('destroyed')) return <Badge variant="danger">{action}</Badge>;
    return <Badge variant="secondary">{action}</Badge>;
  };

  return (
    <div className="mt-4">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>ID</TableHead>
            <TableHead>Action</TableHead>
            <TableHead>Hash (Partial)</TableHead>
            <TableHead className="text-right">Time</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {entries.map((e) => (
            <TableRow key={e.id}>
              <TableCell className="font-mono text-xs text-textMuted">#{e.id}</TableCell>
              <TableCell>{getActionBadge(e.action)}</TableCell>
              <TableCell className="font-mono text-xs text-textMuted opacity-70">
                {e.entry_hash.slice(0, 16)}...
              </TableCell>
              <TableCell className="text-right text-textMuted text-xs">
                {formatDate(e.created_at)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};

export default AuditViewer;