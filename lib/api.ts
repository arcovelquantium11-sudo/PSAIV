import {
  OrgResponse,
  UserResponse,
  TokenResponse,
  VaultResponse,
  InteractionResponse,
  ConsentResponse,
  AuditEntry,
  AuditVerifyResult,
} from './types';

// --- MOCK DATABASE IN LOCAL STORAGE ---

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const getStorage = <T>(key: string, defaultVal: T): T => {
  const val = localStorage.getItem(`psav_db_${key}`);
  return val ? JSON.parse(val) : defaultVal;
};

const setStorage = <T>(key: string, val: T) => {
  localStorage.setItem(`psav_db_${key}`, JSON.stringify(val));
};

// --- MOCK API FUNCTIONS ---

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

// Auth
export async function createOrg(name: string): Promise<OrgResponse> {
  await delay(500);
  const org: OrgResponse = {
    id: crypto.randomUUID(),
    name,
    signing_public_key_hex: Array.from(crypto.getRandomValues(new Uint8Array(32)))
      .map(b => b.toString(16).padStart(2, '0')).join(''),
    created_at: new Date().toISOString(),
  };
  setStorage('org', org);
  return org;
}

export async function createUser(orgId: string, oidcSub: string, email?: string): Promise<UserResponse> {
  await delay(500);
  const user: UserResponse = {
    id: crypto.randomUUID(),
    org_id: orgId,
    did: `did:psav:${orgId}:${crypto.randomUUID()}`,
    email: email || null,
    oidc_sub: oidcSub,
    created_at: new Date().toISOString(),
  };
  setStorage('user', user);
  return user;
}

export async function getDevToken(oidcSub: string, orgId: string): Promise<TokenResponse> {
  await delay(300);
  return {
    access_token: `mock_jwt_${oidcSub}_${orgId}_${Date.now()}`,
    token_type: 'bearer',
  };
}

// Vaults
export async function createVault(name: string): Promise<VaultResponse> {
  await delay(400);
  const vaults = getStorage<VaultResponse[]>('vaults', []);
  const user = getStorage<UserResponse | null>('user', null);
  
  if (!user) throw new ApiError(401, "Unauthorized");

  const newVault: VaultResponse = {
    id: crypto.randomUUID(),
    user_id: user.id,
    org_id: user.org_id,
    name,
    created_at: new Date().toISOString(),
  };
  
  setStorage('vaults', [newVault, ...vaults]);
  await addAuditLog(user.org_id, user.id, newVault.id, "vault.created", { name });
  return newVault;
}

export async function listVaults(): Promise<VaultResponse[]> {
  await delay(300);
  return getStorage<VaultResponse[]>('vaults', []);
}

export async function getVault(id: string): Promise<VaultResponse> {
  await delay(200);
  const vaults = getStorage<VaultResponse[]>('vaults', []);
  const vault = vaults.find(v => v.id === id);
  if (!vault) throw new ApiError(404, "Vault not found");
  return vault;
}

// Interactions
export async function logInteraction(
  vaultId: string,
  prompt: string,
  response: string,
  toolId?: string
): Promise<InteractionResponse> {
  await delay(400);
  const interactions = getStorage<InteractionResponse[]>('interactions', []);
  const vaultInteractions = interactions.filter(i => i.vault_id === vaultId);
  const user = getStorage<UserResponse>('user', {} as any);

  const newInteraction: InteractionResponse = {
    id: crypto.randomUUID(),
    vault_id: vaultId,
    sequence: vaultInteractions.length + 1,
    prompt,
    response,
    tool_id: toolId || null,
    tool_metadata: null,
    timestamp: new Date().toISOString(),
    created_at: new Date().toISOString(),
  };

  setStorage('interactions', [...interactions, newInteraction]);
  await addAuditLog(user.org_id, user.id, vaultId, "interaction.logged", { interaction_id: newInteraction.id });
  return newInteraction;
}

export async function listInteractions(
  vaultId: string,
  limit = 50,
  offset = 0
): Promise<InteractionResponse[]> {
  await delay(300);
  const interactions = getStorage<InteractionResponse[]>('interactions', []);
  const vaultInteractions = interactions
    .filter(i => i.vault_id === vaultId)
    .sort((a, b) => a.sequence - b.sequence);
    
  // Log read audit
  const user = getStorage<UserResponse>('user', {} as any);
  if (user && user.org_id) {
     // Don't await to avoid infinite loop logic in a real app, but ok here
     // Actually skipping excessive audit log for reads in this mock to keep it clean
  }
  
  return vaultInteractions.slice(offset, offset + limit);
}

// Consent
export async function grantConsent(
  vaultId: string,
  clientId: string,
  scopes: string[],
  ttlSeconds: number
): Promise<ConsentResponse> {
  await delay(400);
  const grants = getStorage<ConsentResponse[]>('grants', []);
  const newGrant: ConsentResponse = {
    id: crypto.randomUUID(),
    vault_id: vaultId,
    client_id: clientId,
    scopes,
    expires_at: new Date(Date.now() + ttlSeconds * 1000).toISOString(),
    revoked_at: null,
    created_at: new Date().toISOString(),
  };
  setStorage('grants', [...grants, newGrant]);
  
  const user = getStorage<UserResponse>('user', {} as any);
  await addAuditLog(user.org_id, user.id, vaultId, "consent.granted", { client_id: clientId, scopes });
  
  return newGrant;
}

export async function listConsent(vaultId: string): Promise<ConsentResponse[]> {
  await delay(300);
  const grants = getStorage<ConsentResponse[]>('grants', []);
  return grants.filter(g => g.vault_id === vaultId);
}

export async function revokeConsent(vaultId: string, grantId: string): Promise<ConsentResponse> {
  await delay(300);
  const grants = getStorage<ConsentResponse[]>('grants', []);
  const index = grants.findIndex(g => g.id === grantId);
  if (index === -1) throw new ApiError(404, "Grant not found");
  
  const updatedGrant = { ...grants[index], revoked_at: new Date().toISOString() };
  grants[index] = updatedGrant;
  setStorage('grants', grants);
  
  const user = getStorage<UserResponse>('user', {} as any);
  await addAuditLog(user.org_id, user.id, vaultId, "consent.revoked", { grant_id: grantId });
  
  return updatedGrant;
}

// Audit
async function addAuditLog(orgId: string, userId: string, vaultId: string | null, action: string, detail: any) {
  const logs = getStorage<AuditEntry[]>('audit', []);
  const lastHash = logs.length > 0 ? logs[logs.length - 1].entry_hash : "0".repeat(64);
  
  // Simple fake hash for demo
  const entryHash = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
  
  const entry: AuditEntry = {
    id: logs.length + 1,
    org_id: orgId,
    user_id: userId,
    vault_id: vaultId,
    action,
    detail,
    prev_hash: lastHash,
    entry_hash: entryHash,
    created_at: new Date().toISOString()
  };
  setStorage('audit', [...logs, entry]);
}

export async function listAuditLog(limit = 100, offset = 0): Promise<AuditEntry[]> {
  await delay(300);
  const logs = getStorage<AuditEntry[]>('audit', []);
  return logs.slice().reverse().slice(offset, offset + limit);
}

export async function createCheckpoint(): Promise<unknown> {
  await delay(500);
  const user = getStorage<UserResponse>('user', {} as any);
  await addAuditLog(user.org_id, user.id, null, "checkpoint.created", { root_hash: "mock_hash" });
  return {};
}

export async function verifyAudit(): Promise<AuditVerifyResult> {
  await delay(1000);
  const logs = getStorage<AuditEntry[]>('audit', []);
  return {
    valid: true,
    entries_checked: logs.length,
    last_hash: logs.length > 0 ? logs[logs.length - 1].entry_hash : "0000",
    checkpoints_verified: Math.floor(logs.length / 5),
    errors: [],
  };
}

// Export
export async function exportVault(vaultId: string): Promise<Blob> {
  await delay(800);
  // Mock zip content
  const content = JSON.stringify({ mock: "zip-content", vaultId });
  return new Blob([content], { type: "application/zip" });
}

export async function eraseVault(vaultId: string): Promise<{ status: string }> {
  await delay(1000);
  // In a real app this destroys keys. In mock, we'll wipe interactions.
  const interactions = getStorage<InteractionResponse[]>('interactions', []);
  const cleaned = interactions.map(i => {
    if (i.vault_id === vaultId) {
      return { ...i, prompt: "[ERASED]", response: "[ERASED]", tool_metadata: null };
    }
    return i;
  });
  setStorage('interactions', cleaned);
  
  const user = getStorage<UserResponse>('user', {} as any);
  await addAuditLog(user.org_id, user.id, vaultId, "key.destroyed", { reason: "cryptographic_erasure" });

  return { status: "erased" };
}