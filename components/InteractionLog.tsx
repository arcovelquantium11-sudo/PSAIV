import React from 'react';
import { InteractionResponse } from '../lib/types';
import { MessageSquare, Terminal, Hash, Copy } from 'lucide-react';
import { Card, CardContent } from './ui/Card';
import { Badge } from './ui/Badge';
import { formatDate } from '../lib/utils';
import Button from './ui/Button';
import { useToast } from '../hooks/use-toast';

interface Props {
  interactions: InteractionResponse[];
}

const InteractionLog: React.FC<Props> = ({ interactions }) => {
  const { addToast } = useToast();

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    addToast(`Copied ${label} to clipboard`, "success");
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-textMuted mb-2">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4" />
          <h3 className="text-sm font-medium uppercase tracking-wider">Interaction Log</h3>
        </div>
        <Badge variant="secondary">{interactions.length} entries</Badge>
      </div>

      {interactions.length === 0 && (
        <div className="p-12 border border-dashed border-border rounded-lg text-center text-textMuted bg-surface/30">
          <MessageSquare className="w-8 h-8 mx-auto mb-3 opacity-20" />
          <p>No interactions recorded in this vault yet.</p>
        </div>
      )}

      <div className="space-y-4">
        {interactions.map((ix) => (
          <Card key={ix.id} className="group">
            <CardContent className="p-4">
              <div className="flex justify-between items-center mb-4 pb-3 border-b border-border/50">
                <div className="flex items-center gap-3">
                  <Badge variant="default" className="gap-1">
                    <Hash className="w-3 h-3" />
                    {ix.sequence}
                  </Badge>
                  {ix.tool_id && (
                    <Badge variant="outline" className="gap-1 bg-background">
                      <Terminal className="w-3 h-3" />
                      {ix.tool_id}
                    </Badge>
                  )}
                </div>
                <span className="text-xs text-textMuted">
                  {formatDate(ix.timestamp)}
                </span>
              </div>

              <div className="grid gap-4">
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-[10px] uppercase font-bold text-textMuted tracking-wider">Prompt</span>
                    <button onClick={() => handleCopy(ix.prompt, "prompt")} className="text-textMuted hover:text-text opacity-0 group-hover:opacity-100 transition-opacity">
                      <Copy className="w-3 h-3" />
                    </button>
                  </div>
                  <div className="bg-background p-3 rounded-lg border border-border font-mono text-text text-sm whitespace-pre-wrap leading-relaxed">
                    {ix.prompt}
                  </div>
                </div>
                
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-[10px] uppercase font-bold text-textMuted tracking-wider">Response</span>
                    <button onClick={() => handleCopy(ix.response, "response")} className="text-textMuted hover:text-text opacity-0 group-hover:opacity-100 transition-opacity">
                      <Copy className="w-3 h-3" />
                    </button>
                  </div>
                  <div className="bg-background/50 p-3 rounded-lg border border-border font-mono text-sm text-[#a5f3a6] whitespace-pre-wrap leading-relaxed shadow-inner">
                    {ix.response}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default InteractionLog;