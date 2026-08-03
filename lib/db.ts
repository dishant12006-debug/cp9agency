import fs from 'fs';
import path from 'path';

const DB_FILE = path.join(process.cwd(), 'data', 'db.json');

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
  email: string;
  createdAt: string;
}

interface DatabaseSchema {
  contacts: ContactSubmission[];
  newsletter: NewsletterSubscriber[];
}

// Ensure database directory and file exist
function initializeDb() {
  const dir = path.dirname(DB_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const initialData: DatabaseSchema = {
      contacts: [],
      newsletter: []
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2), 'utf-8');
  }
}

// Read database
export function readDb(): DatabaseSchema {
  initializeDb();
  try {
    const content = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(content) as DatabaseSchema;
  } catch (error) {
    console.error('Error reading database file, resetting database:', error);
    const initialData: DatabaseSchema = { contacts: [], newsletter: [] };
    return initialData;
  }
}

// Write database
export function writeDb(data: DatabaseSchema): void {
  initializeDb();
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

// Add a contact submission
export function addContact(submission: Omit<ContactSubmission, 'id' | 'createdAt'>): ContactSubmission {
  const db = readDb();
  const newSubmission: ContactSubmission = {
    ...submission,
    id: `contact_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
    createdAt: new Date().toISOString()
  };
  db.contacts.push(newSubmission);
  writeDb(db);
  return newSubmission;
}

// Add a newsletter subscriber
export function addNewsletter(email: string): boolean {
  const db = readDb();
  const normalizedEmail = email.toLowerCase().trim();
  
  // Prevent duplicates
  const exists = db.newsletter.some(sub => sub.email.toLowerCase() === normalizedEmail);
  if (exists) {
    return false;
  }
  
  db.newsletter.push({
    email: normalizedEmail,
    createdAt: new Date().toISOString()
  });
  writeDb(db);
  return true;
}
