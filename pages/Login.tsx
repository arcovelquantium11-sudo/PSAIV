import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createOrg, createUser, getDevToken } from '../lib/api';
import { useAuth } from '../lib/auth';
import { Hexagon, ArrowRight, Loader2 } from 'lucide-react';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const { saveAuth } = useAuth();
  const [orgName, setOrgName] = useState("My Organization");
  const [email, setEmail] = useState("user@example.com");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleBootstrap(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      // 1. Create org
      const org = await createOrg(orgName);

      // 2. Create user
      const oidcSub = `dev-${Date.now()}`;
      const user = await createUser(org.id, oidcSub, email);

      // 3. Get dev token
      const tok = await getDevToken(oidcSub, org.id);

      // 4. Save auth
      saveAuth({
        token: tok.access_token,
        orgId: org.id,
        userId: user.id,
        oidcSub,
      });

      navigate("/dashboard");
    } catch (e: any) {
      setError(e.message || "Bootstrap failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex items-center justify-center min-h-[50vh]">
      <div className="w-full max-w-md p-8 bg-surface border border-border rounded-xl shadow-2xl">
        <div className="text-center mb-8">
          <div className="bg-primary/10 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4">
            <Hexagon className="w-6 h-6 text-primary" />
          </div>
          <h2 className="text-2xl font-bold text-white">Dev Bootstrap</h2>
          <p className="text-sm text-textMuted mt-2">
            Simulate OIDC login by bootstrapping a new Org and User environment.
          </p>
        </div>

        <form onSubmit={handleBootstrap} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-textMuted mb-1.5">Organization Name</label>
            <input
              type="text"
              value={orgName}
              onChange={(e) => setOrgName(e.target.value)}
              className="w-full px-4 py-2.5 bg-background border border-border rounded-lg text-text focus:border-primary focus:ring-1 focus:ring-primary transition-all outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-textMuted mb-1.5">User Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2.5 bg-background border border-border rounded-lg text-text focus:border-primary focus:ring-1 focus:ring-primary transition-all outline-none"
              required
            />
          </div>

          {error && (
            <div className="p-3 bg-dangerSurface border border-danger/30 rounded-lg text-dangerText text-xs">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-primary hover:bg-primaryHover text-white rounded-lg font-medium transition-all flex items-center justify-center gap-2 mt-6"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Bootstrapping...
              </>
            ) : (
              <>
                Bootstrap & Login
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;