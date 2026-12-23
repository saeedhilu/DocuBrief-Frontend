export interface BackendUser {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  is_email_verified: boolean;
  email_verified_at: string | null;
  date_joined: string;
}

export interface User {
  id: string;
  name: string;
  firstName: string;
  lastName: string;
  email: string;
  isEmailVerified: boolean;
  emailVerifiedAt: string | null;
  organization?: string;
  role: string;
  avatarUrl?: string;
  createdAt: string;
}

export function mapBackendUser(raw: BackendUser): User {
  const firstName = raw.first_name?.trim() || '';
  const lastName = raw.last_name?.trim() || '';
  const fullName = [firstName, lastName].filter(Boolean).join(' ').trim();
  return {
    id: raw.id,
    name: fullName || raw.email.split('@')[0],
    firstName,
    lastName,
    email: raw.email,
    isEmailVerified: raw.is_email_verified,
    emailVerifiedAt: raw.email_verified_at,
    role: 'Member',
    createdAt: raw.date_joined,
  };
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface RegisterResult {
  message: string;
  user: User;
}

export interface VerifyEmailResult {
  message: string;
  user: User;
}

export interface ResendVerificationResult {
  message: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  firstName: string;
  lastName?: string;
  email: string;
  password: string;
}

export interface UpdateProfilePayload {
  firstName: string;
  lastName?: string;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
}
