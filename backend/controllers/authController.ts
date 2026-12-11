import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import type { Request, Response } from 'express';
import { getStore, saveStore, toSafeUser } from '../db/store.ts';
import type { AuthenticatedRequest } from '../middleware/auth.ts';
import { signAuthToken } from '../middleware/auth.ts';
import type { User } from '../types.ts';
import { isNonEmptyString, isValidEmail, isValidPhone } from '../utils/validation.ts';

function timingSafeMatch(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export async function signup(req: Request, res: Response): Promise<void> {
  const { fullName, email, phone, password, confirmPassword } = req.body ?? {};

  if (!isNonEmptyString(fullName, 100)) {
    res.status(400).json({ error: 'Please enter your full name.' });
    return;
  }
  if (!isValidEmail(email)) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }
  if (!isValidPhone(phone)) {
    res.status(400).json({ error: 'Please enter a valid phone number.' });
    return;
  }
  if (typeof password !== 'string' || password.length < 6 || password.length > 128) {
    res.status(400).json({ error: 'Password must be between 6 and 128 characters.' });
    return;
  }
  if (password !== confirmPassword) {
    res.status(400).json({ error: 'Passwords do not match.' });
    return;
  }

  const normalizedEmail = email.trim().toLowerCase();
  const store = getStore();
  const existing = store.users.find((u) => u.email.toLowerCase() === normalizedEmail);
  if (existing && existing.passwordHash) {
    res.status(409).json({ error: 'An account with this email already exists.' });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);

  if (existing && !existing.passwordHash) {
    existing.fullName = fullName.trim();
    existing.phone = phone.trim();
    existing.passwordHash = passwordHash;
    saveStore(store);
    const token = signAuthToken(existing.id, existing.role);
    res.status(201).json({ token, user: toSafeUser(existing) });
    return;
  }

  const newUser: User = {
    id: `user-${crypto.randomUUID()}`,
    fullName: fullName.trim(),
    email: normalizedEmail,
    phone: phone.trim(),
    passwordHash,
    role: 'customer',
    createdAt: new Date().toISOString(),
  };

  store.users.push(newUser);
  saveStore(store);

  const token = signAuthToken(newUser.id, newUser.role);
  res.status(201).json({ token, user: toSafeUser(newUser) });
}

export async function login(req: Request, res: Response): Promise<void> {
  const { email, password } = req.body ?? {};
  if (!isValidEmail(email) || typeof password !== 'string' || password.length === 0) {
    res.status(400).json({ error: 'Please enter both email and password.' });
    return;
  }

  const normalizedEmail = email.trim().toLowerCase();
  const store = getStore();
  const user = store.users.find((u) => u.email.toLowerCase() === normalizedEmail);

  if (!user || !user.passwordHash) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  const token = signAuthToken(user.id, user.role);
  res.json({ token, user: toSafeUser(user) });
}

export function getMe(req: AuthenticatedRequest, res: Response): void {
  if (!req.user) {
    res.status(401).json({ error: 'Not authenticated.' });
    return;
  }
  res.json({ user: req.user });
}

export function updateProfile(req: AuthenticatedRequest, res: Response): void {
  if (!req.user) {
    res.status(401).json({ error: 'Not authenticated.' });
    return;
  }
  const { fullName, phone } = req.body ?? {};
  if (!isNonEmptyString(fullName, 100)) {
    res.status(400).json({ error: 'Full name is required.' });
    return;
  }
  if (!isValidPhone(phone)) {
    res.status(400).json({ error: 'Valid phone number is required.' });
    return;
  }

  const store = getStore();
  const user = store.users.find((u) => u.id === req.user!.id);
  if (!user) {
    res.status(404).json({ error: 'User not found.' });
    return;
  }

  user.fullName = fullName.trim();
  user.phone = phone.trim();
  saveStore(store);

  res.json({ user: toSafeUser(user) });
}

export function getManagerStatus(_req: Request, res: Response): void {
  const store = getStore();
  const managerExists = store.users.some((u) => u.role === 'manager' && Boolean(u.passwordHash));
  const envPasscodeConfigured = Boolean(process.env.MANAGER_ACCESS_PASSCODE?.trim());
  res.json({
    managerClaimed: managerExists,
    envPasscodeConfigured,
  });
}

export async function setupFirstManager(req: Request, res: Response): Promise<void> {
  const store = getStore();
  const managerExists = store.users.some((u) => u.role === 'manager' && Boolean(u.passwordHash));
  const envPasscode = process.env.MANAGER_ACCESS_PASSCODE?.trim() || '';

  const { fullName, email, phone, password, confirmPassword, passcode } = req.body ?? {};

  if (envPasscode) {
    if (typeof passcode !== 'string' || !timingSafeMatch(passcode.trim(), envPasscode)) {
      res.status(403).json({ error: 'Invalid manager setup passcode.' });
      return;
    }
  } else if (managerExists) {
    res.status(403).json({ error: 'Manager account is already configured. Please sign in.' });
    return;
  }

  if (!isNonEmptyString(fullName, 100)) {
    res.status(400).json({ error: 'Manager full name is required.' });
    return;
  }
  if (!isValidEmail(email)) {
    res.status(400).json({ error: 'Please enter a valid manager email.' });
    return;
  }
  if (!isValidPhone(phone || '+1 (415) 555-0100')) {
    res.status(400).json({ error: 'Please enter a valid phone number.' });
    return;
  }
  if (typeof password !== 'string' || password.length < 8 || password.length > 128) {
    res.status(400).json({ error: 'Manager password must be at least 8 characters.' });
    return;
  }
  if (password !== confirmPassword) {
    res.status(400).json({ error: 'Passwords do not match.' });
    return;
  }

  const normalizedEmail = email.trim().toLowerCase();
  if (store.users.some((u) => u.email.toLowerCase() === normalizedEmail && Boolean(u.passwordHash))) {
    res.status(409).json({ error: 'This email is already registered.' });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const manager: User = {
    id: `mgr-${crypto.randomUUID()}`,
    fullName: fullName.trim(),
    email: normalizedEmail,
    phone: (phone || '+1 (415) 555-0100').trim(),
    passwordHash,
    role: 'manager',
    createdAt: new Date().toISOString(),
  };

  store.users.push(manager);
  saveStore(store);

  const token = signAuthToken(manager.id, manager.role);
  res.status(201).json({ token, user: toSafeUser(manager) });
}

export async function managerLogin(req: Request, res: Response): Promise<void> {
  const { email, password, passcode } = req.body ?? {};
  const envPasscode = process.env.MANAGER_ACCESS_PASSCODE?.trim() || '';
  const store = getStore();

  // Optional environment passcode override when configured
  if (envPasscode && typeof passcode === 'string' && passcode.trim().length > 0) {
    if (!timingSafeMatch(passcode.trim(), envPasscode)) {
      res.status(401).json({ error: 'Invalid manager passcode.' });
      return;
    }
    let manager = store.users.find((u) => u.role === 'manager');
    if (!manager) {
      const placeholderHash = await bcrypt.hash(crypto.randomBytes(16).toString('hex'), 10);
      manager = {
        id: `mgr-${crypto.randomUUID()}`,
        fullName: 'Executive Manager',
        email: isValidEmail(email) ? email.trim().toLowerCase() : 'manager@foodiehub.local',
        phone: '+1 (415) 555-0100',
        passwordHash: placeholderHash,
        role: 'manager',
        createdAt: new Date().toISOString(),
      };
      store.users.push(manager);
      saveStore(store);
    }
    const token = signAuthToken(manager.id, manager.role);
    res.json({ token, user: toSafeUser(manager) });
    return;
  }

  if (!isValidEmail(email) || typeof password !== 'string' || password.length === 0) {
    res.status(400).json({ error: 'Please enter manager email and password.' });
    return;
  }

  const normalizedEmail = email.trim().toLowerCase();
  const user = store.users.find(
    (u) => u.email.toLowerCase() === normalizedEmail && u.role === 'manager',
  );

  if (!user || !user.passwordHash) {
    res.status(401).json({ error: 'Invalid manager credentials.' });
    return;
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    res.status(401).json({ error: 'Invalid manager credentials.' });
    return;
  }

  const token = signAuthToken(user.id, user.role);
  res.json({ token, user: toSafeUser(user) });
}
