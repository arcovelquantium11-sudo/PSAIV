import React from "react";
import { useAuth } from "../lib/auth";
import { Card, CardHeader, CardTitle, CardContent } from "../components/ui/Card";
import { Badge } from "../components/ui/Badge";
import { User, Fingerprint, Shield, Mail } from "lucide-react";

const Profile: React.FC = () => {
  const { auth } = useAuth();

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex items-start gap-6">
        <Card className="w-full">
          <CardHeader>
            <CardTitle>User Profile</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row gap-8 items-start">
              <div className="w-24 h-24 rounded-full bg-surface border-2 border-primary/20 flex items-center justify-center text-primary">
                <User className="w-12 h-12" />
              </div>
              
              <div className="flex-1 space-y-6 w-full">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-textMuted flex items-center gap-2">
                      <Mail className="w-3 h-3" />
                      Email
                    </label>
                    <div className="text-sm font-medium p-2 bg-background rounded border border-border">
                      {auth?.oidcSub || "user@example.com"}
                    </div>
                  </div>
                  
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-textMuted flex items-center gap-2">
                      <Fingerprint className="w-3 h-3" />
                      User ID
                    </label>
                    <div className="text-sm font-mono text-textMuted p-2 bg-background rounded border border-border truncate">
                      {auth?.userId}
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-medium text-textMuted flex items-center gap-2">
                    <Shield className="w-3 h-3" />
                    Decentralized Identity (DID)
                  </label>
                  <div className="p-3 bg-background border border-border rounded-lg font-mono text-xs text-primary break-all">
                    did:psav:{auth?.orgId}:{auth?.userId}
                  </div>
                </div>

                <div className="flex gap-2">
                   <Badge variant="success">Active</Badge>
                   <Badge variant="secondary">Admin</Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Profile;