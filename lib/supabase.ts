import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  service: string;
  budget: string;
  message: string;
  createdAt: string;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  createdAt: string;
}

interface ContactRow {
  id: number | string;
  name: string;
  email: string;
  service: string;
  budget: string;
  message: string;
  created_at: string;
}

interface NewsletterRow {
  id: number | string;
  email: string;
  created_at: string;
}

function getSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publicKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const secretKey =
    process.env.SUPABASE_SECRET_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !publicKey) {
    throw new Error(
      'Missing Supabase env vars: set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.'
    );
  }

  return { url, publicKey, secretKey };
}

let cachedPublicClient: SupabaseClient | null = null;
let cachedAdminClient: SupabaseClient | null = null;

function getPublicClient(): SupabaseClient {
  if (!cachedPublicClient) {
    const { url, publicKey } = getSupabaseConfig();
    cachedPublicClient = createClient(url, publicKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
  }
  return cachedPublicClient;
}

function getOptionalAdminClient(): SupabaseClient | null {
  if (cachedAdminClient) return cachedAdminClient;
  const { url, secretKey } = getSupabaseConfig();
  if (!secretKey) return null;
  cachedAdminClient = createClient(url, secretKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  return cachedAdminClient;
}

function getRequiredAdminClient(): SupabaseClient {
  const client = getOptionalAdminClient();
  if (!client) {
    throw new Error(
      'Missing SUPABASE_SECRET_KEY (or SUPABASE_SERVICE_ROLE_KEY) for admin database access.'
    );
  }
  return client;
}

export async function addContact(
  submission: Omit<ContactSubmission, 'id' | 'createdAt'>
): Promise<ContactSubmission> {
  // Prefer admin client on server; fall back to publishable key (allowed by INSERT RLS policy without SELECT).
  const client = getOptionalAdminClient() ?? getPublicClient();
  const createdAt = new Date().toISOString();

  const { error } = await client.from('contacts').insert([
    {
      name: submission.name,
      email: submission.email,
      service: submission.service,
      budget: submission.budget,
      message: submission.message,
    },
  ]);

  if (error) {
    throw new Error(`Failed to save contact: ${error.message}`);
  }

  return {
    id: `contact_${Date.now()}`,
    ...submission,
    createdAt,
  };
}

export async function addNewsletter(email: string): Promise<boolean> {
  const client = getOptionalAdminClient() ?? getPublicClient();
  const normalizedEmail = email.toLowerCase().trim();

  const { error } = await client
    .from('newsletter')
    .insert([{ email: normalizedEmail }]);

  if (error) {
    if (error.code === '23505') {
      return false;
    }
    throw new Error(`Failed to subscribe: ${error.message}`);
  }

  return true;
}

export async function getAllContacts(): Promise<ContactSubmission[]> {
  const client = getRequiredAdminClient();
  const { data, error } = await client
    .from('contacts')
    .select('id, name, email, service, budget, message, created_at')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Failed to fetch contacts: ${error.message}`);
  }

  return ((data ?? []) as ContactRow[]).map((row) => ({
    id: String(row.id),
    name: row.name,
    email: row.email,
    service: row.service,
    budget: row.budget,
    message: row.message,
    createdAt: row.created_at,
  }));
}

export async function getAllNewsletter(): Promise<NewsletterSubscriber[]> {
  const client = getRequiredAdminClient();
  const { data, error } = await client
    .from('newsletter')
    .select('id, email, created_at')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Failed to fetch newsletter subscribers: ${error.message}`);
  }

  return ((data ?? []) as NewsletterRow[]).map((row) => ({
    id: String(row.id),
    email: row.email,
    createdAt: row.created_at,
  }));
}
