export type AuthUser = {
  id: number;
  username: string;
  firstName: string;
  lastName: string;
  email: string;
};

export type LoginResponse = {
  accessToken: string;
  refreshToken?: string;
  id: number;
  username: string;
  firstName: string;
  lastName: string;
  email: string;
};

export type AuthSession = { accessToken: string; user: AuthUser };

export async function login(username: string, password: string): Promise<AuthSession> {
  const response = await fetch('https://dummyjson.com/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password, expiresInMins: 60 }),
  });
  const payload = (await response.json()) as LoginResponse & { message?: string };
  if (!response.ok || !payload.accessToken) {
    throw new Error(payload.message || 'Could not sign in. Check your username and password.');
  }
  const { accessToken, id, username: returnedUsername, firstName, lastName, email } = payload;
  return { accessToken, user: { id, username: returnedUsername, firstName, lastName, email } };
}

export async function register(displayName: string, email: string, password: string): Promise<void> {
  const [firstName, ...rest] = displayName.trim().split(/\s+/);
  const response = await fetch('https://dummyjson.com/users/add', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ firstName, lastName: rest.join(' ') || 'Orbit', email, password, age: 20 }),
  });
  if (!response.ok) throw new Error('Registration could not be completed. Please try again.');
}
