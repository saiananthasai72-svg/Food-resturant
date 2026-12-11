import crypto from 'crypto';
import type { Request, Response } from 'express';
import { getStore, saveStore } from '../db/store.ts';
import type { ContactMessage } from '../types.ts';
import { isNonEmptyString, isValidEmail, isValidPhone } from '../utils/validation.ts';

export function submitContactMessage(req: Request, res: Response): void {
  const { name, email, phone, subject, message } = req.body ?? {};

  if (!isNonEmptyString(name, 100)) {
    res.status(400).json({ error: 'Please enter your name.' });
    return;
  }
  if (!isValidEmail(email)) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }
  if (phone && !isValidPhone(phone)) {
    res.status(400).json({ error: 'Please enter a valid phone number.' });
    return;
  }
  if (!isNonEmptyString(subject, 120)) {
    res.status(400).json({ error: 'Please enter a subject.' });
    return;
  }
  if (!isNonEmptyString(message, 1500) || message.trim().length < 10) {
    res.status(400).json({ error: 'Please write a message of at least 10 characters.' });
    return;
  }

  const store = getStore();
  const entry: ContactMessage = {
    id: `msg-${crypto.randomUUID().slice(0, 8)}`,
    name: name.trim(),
    email: email.trim().toLowerCase(),
    phone: typeof phone === 'string' ? phone.trim() : '',
    subject: subject.trim(),
    message: message.trim(),
    status: 'new',
    createdAt: new Date().toISOString(),
  };

  store.contactMessages.unshift(entry);
  saveStore(store);
  res.status(201).json({ message: entry });
}

export function listContactMessages(_req: Request, res: Response): void {
  const store = getStore();
  const messages = [...store.contactMessages].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
  res.json({ messages });
}

export function updateContactStatus(req: Request, res: Response): void {
  const { id } = req.params;
  const { status } = req.body ?? {};
  if (status !== 'new' && status !== 'resolved') {
    res.status(400).json({ error: 'Invalid status.' });
    return;
  }
  const store = getStore();
  const msg = store.contactMessages.find((m) => m.id === id);
  if (!msg) {
    res.status(404).json({ error: 'Message not found.' });
    return;
  }
  msg.status = status;
  saveStore(store);
  res.json({ message: msg });
}
