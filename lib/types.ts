export interface OrgResponse {
  id: string;
  name: string;
  signing_public_key_hex: string;
  created_at: string;
}

export interface UserResponse {
  id: string;
  org_id: string;
  did: string;
  email: string | null;
  oidc_sub: string | null;
  created_at: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
}

export interface VaultResponse {
  id: string;
  user_id: string;
  org_id: string;
  name: string;
  created_at: string;
}

export interface InteractionResponse {
  id: string;
  vault_id: string;
  sequence: number;
  prompt: string;
  response: string;
  tool_id: string | null;
  tool_metadata: Record<string, unknown> | null;
  timestamp: string;
  created_at: string;
}

export interface ConsentResponse {
  id: string;
  vault_id: string;
  client_id: string;
  scopes: string[];
  expires_at: string;
  revoked_at: string | null;
  created_at: string;
}

export interface AuditEntry {
  id: number;
  org_id: string;
  vault_id: string | null;
  user_id: string | null;
  action: string;
  detail: Record<string, unknown> | null;
  prev_hash: string;
  entry_hash: string;
  created_at: string;
}

export interface AuditVerifyResult {
  valid: boolean;
  entries_checked: number;
  last_hash: string;
  checkpoints_verified: number;
  errors: string[];
}

export interface AuthState {
  token: string;
  orgId: string;
  userId: string;
  oidcSub: string;
}