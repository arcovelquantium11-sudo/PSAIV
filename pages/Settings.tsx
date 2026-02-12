import React, { useState } from "react";
import { useAuth } from "../lib/auth";
import { Card, CardHeader, CardTitle, CardContent } from "../components/ui/Card";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";
import { Badge } from "../components/ui/Badge";
import { Save, AlertTriangle, Key } from "lucide-react";
import { useToast } from "../hooks/use-toast";

const Settings: React.FC = () => {
  const { auth } = useAuth();
  const { addToast } = useToast();
  const [orgName, setOrgName] = useState("My Organization");
  const [loading, setLoading] = useState(false);

  const handleSave = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      addToast("Organization settings saved successfully", "success");
    }, 800);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <Card>
        <CardHeader>
          <CardTitle>Organization Settings</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input
              label="Organization Name"
              value={orgName}
              onChange={(e) => setOrgName(e.target.value)}
            />
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-textMuted">Organization ID</label>
              <div className="px-4 py-2.5 bg-background border border-border rounded-lg text-sm text-textMuted font-mono flex items-center justify-between">
                {auth?.orgId}
                <Badge variant="outline">Read Only</Badge>
              </div>
            </div>
          </div>
          
          <div className="pt-2">
            <Button onClick={handleSave} isLoading={loading} icon={Save}>
              Save Changes
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Key className="w-5 h-5 text-primary" />
            API Keys & Access
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-textMuted mb-4">
            Manage your developer API keys used to access the Vault programmatically.
          </p>
          <div className="bg-surface border border-border rounded-lg p-4 flex items-center justify-between">
            <div className="space-y-1">
              <div className="text-sm font-medium">Default Dev Key</div>
              <div className="text-xs text-textMuted font-mono">
                {auth?.token.slice(0, 20)}...
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={() => navigator.clipboard.writeText(auth?.token || "")}>
              Copy Key
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="border-danger/30">
        <CardHeader className="bg-dangerSurface/10">
          <CardTitle className="text-dangerText flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" />
            Danger Zone
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-textMuted">
            Permanent actions that cannot be undone.
          </p>
          <div className="flex items-center justify-between p-4 border border-danger/20 rounded-lg bg-dangerSurface/5">
            <div>
              <h4 className="text-sm font-medium text-dangerText">Delete Organization</h4>
              <p className="text-xs text-textMuted">This will delete all vaults, users, and data associated with this org.</p>
            </div>
            <Button variant="danger" size="sm" onClick={() => addToast("This feature is disabled in demo mode", "error")}>
              Delete Org
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Settings;