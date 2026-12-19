'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Search, Download, User, Mail, DollarSign, Calendar, RefreshCw, Layers, CheckCircle2, ChevronRight, Inbox, Eye, X, Lock, LogOut } from 'lucide-react';
import Link from 'next/link';

interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  service: string;
  budget: string;
  message: string;
  createdAt: string;
}

interface NewsletterSubscriber {
  email: string;
  createdAt: string;
}

export default function AdminDashboard() {
  const [contacts, setContacts] = useState<ContactSubmission[]>([]);
  const [newsletter, setNewsletter] = useState<NewsletterSubscriber[]>([]);
  const [loading, setLoading] = useState(true);
  const [isLocked, setIsLocked] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authenticating, setAuthenticating] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'contacts' | 'newsletter'>('contacts');
  const [searchQuery, setSearchQuery] = useState('');
  const [serviceFilter, setServiceFilter] = useState('All');
  const [selectedContact, setSelectedContact] = useState<ContactSubmission | null>(null);

  // Fetch submissions from API
  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/admin/submissions');
      if (response.status === 401) {
        setIsLocked(true);
        return;
      }
      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || 'Failed to load submissions.');
      }
      const data = await response.json();
      setIsLocked(false);
      setContacts(data.contacts || []);
      setNewsletter(data.newsletter || []);
    } catch (err: any) {
      setError(err.message || 'An error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminPassword.trim()) return;
    setAuthenticating(true);
    setAuthError('');
    try {
      const response = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: adminPassword }),
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || 'Invalid password.');
      }
      setAdminPassword('');
      await fetchData();
    } catch (err: any) {
      setAuthError(err.message || 'Authentication failed.');
    } finally {
      setAuthenticating(false);
    }
  };

  const handleLock = async () => {
    await fetch('/api/admin/auth', { method: 'DELETE' });
    setContacts([]);
    setNewsletter([]);
    setIsLocked(true);
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Format dates cleanly
  const formatDate = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Calculate statistics
  const totalLeads = contacts.length;
  const totalSubscribers = newsletter.length;

  const totalEstimatedBudget = contacts.reduce((sum, item) => {
    let value = 0;
    if (item.budget === '2k-5k') value = 3500;
    else if (item.budget === '5k-10k') value = 7500;
    else if (item.budget === '10k-20k') value = 15000;
    else if (item.budget === '20k+') value = 25000;
    return sum + value;
  }, 0);

  // Filter & Search Contacts
  const filteredContacts = contacts.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.message.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesService =
      serviceFilter === 'All' || c.service === serviceFilter;
    return matchesSearch && matchesService;
  });

  // Filter & Search Newsletter
  const filteredNewsletter = newsletter.filter((n) =>
    n.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Export to CSV
  const exportToCSV = (type: 'contacts' | 'newsletter') => {
    let csvContent = 'data:text/csv;charset=utf-8,';
    
    if (type === 'contacts') {
      csvContent += 'Date,Name,Email,Service,Budget,Message\n';
      filteredContacts.forEach((c) => {
        const row = [
          formatDate(c.createdAt),
          `"${c.name.replace(/"/g, '""')}"`,
          c.email,
          c.service,
          c.budget,
          `"${c.message.replace(/"/g, '""')}"`,
        ].join(',');
        csvContent += row + '\n';
      });
    } else {
      csvContent += 'Date,Email\n';
      filteredNewsletter.forEach((n) => {
        const row = [formatDate(n.createdAt), n.email].join(',');
        csvContent += row + '\n';
      });
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${type}_export_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (isLocked) {
    return (
      <div className="min-h-screen bg-[#050508] text-white font-sans flex items-center justify-center p-4 relative overflow-hidden">
        <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full bg-red-500/10 blur-[150px] pointer-events-none" />
        <div className="w-full max-w-md rounded-2xl border border-white/10 bg-white/[0.02] backdrop-blur-xl p-8 relative z-10 shadow-2xl">
          <div className="w-12 h-12 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mb-6">
            <Lock className="w-5 h-5 text-red-400" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight mb-2">CP9 Admin Access</h1>
          <p className="text-white/50 text-sm mb-6">
            Enter your <code className="text-white/80">ADMIN_SECRET_KEY</code> to view leads and newsletter subscribers.
          </p>
          <form onSubmit={handleUnlock} className="space-y-4">
            <input
              type="password"
              value={adminPassword}
              onChange={(e) => setAdminPassword(e.target.value)}
              placeholder="Enter admin password..."
              required
              autoFocus
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm focus:outline-none focus:border-red-500/50 transition-colors"
            />
            {authError && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs">
                {authError}
              </div>
            )}
            <button
              type="submit"
              disabled={authenticating}
              className="w-full py-3 rounded-xl bg-[#e01a2e] hover:bg-[#c5162a] text-white text-sm font-semibold transition-all cursor-pointer disabled:opacity-50"
            >
              {authenticating ? 'Verifying...' : 'Unlock Dashboard'}
            </button>
          </form>
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-white/40 hover:text-white mt-6 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to site
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050508] text-white font-sans selection:bg-white selection:text-black antialiased relative overflow-x-hidden">
      {/* Background glow effects */}
      <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full bg-blue-500/10 blur-[150px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] rounded-full bg-emerald-500/5 blur-[180px] pointer-events-none" />

      {/* Main container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative z-10">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
          <div>
            <Link 
              href="/"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-white/50 hover:text-white mb-4 transition-colors group"
            >
              <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5" />
              Back to site
            </Link>
            <h1 className="text-4xl font-extrabold tracking-tight">Admin Submissions</h1>
            <p className="text-white/50 text-sm mt-1">Manage leads and newsletter subscribers in real-time.</p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchData}
              disabled={loading}
              className="flex items-center gap-2 px-5 py-3 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-sm font-semibold tracking-wide transition-all duration-300 disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh Data
            </button>
            <button
              onClick={handleLock}
              className="flex items-center gap-2 px-4 py-3 rounded-xl border border-white/10 bg-white/5 hover:bg-red-500/10 hover:border-red-500/30 hover:text-red-400 text-sm font-semibold tracking-wide transition-all duration-300 cursor-pointer"
              title="Lock Dashboard"
            >
              <LogOut className="w-4 h-4" />
              Lock
            </button>
          </div>
        </div>

        {/* Stats Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          
          {/* Card 1: Total Leads */}
          <div className="rounded-2xl border border-white/5 bg-white/[0.02] backdrop-blur-md p-6 relative overflow-hidden group hover:border-white/10 transition-all duration-300">
            <div className="absolute right-4 top-4 text-white/10 group-hover:text-blue-500/20 transition-colors">
              <Inbox className="w-12 h-12" />
            </div>
            <div className="text-white/50 text-xs font-bold uppercase tracking-wider mb-2">Total Contacts</div>
            <div className="text-3xl font-extrabold">{loading ? '...' : totalLeads}</div>
            <div className="text-[10px] text-emerald-400 mt-2 font-semibold">Active project requests</div>
          </div>

          {/* Card 2: Total Subscribers */}
          <div className="rounded-2xl border border-white/5 bg-white/[0.02] backdrop-blur-md p-6 relative overflow-hidden group hover:border-white/10 transition-all duration-300">
            <div className="absolute right-4 top-4 text-white/10 group-hover:text-emerald-500/20 transition-colors">
              <Mail className="w-12 h-12" />
            </div>
            <div className="text-white/50 text-xs font-bold uppercase tracking-wider mb-2">Newsletter Subs</div>
            <div className="text-3xl font-extrabold">{loading ? '...' : totalSubscribers}</div>
            <div className="text-[10px] text-emerald-400 mt-2 font-semibold">Audience list growth</div>
          </div>

          {/* Card 3: Est. Pipeline Value */}
          <div className="rounded-2xl border border-white/5 bg-white/[0.02] backdrop-blur-md p-6 relative overflow-hidden group hover:border-white/10 transition-all duration-300">
            <div className="absolute right-4 top-4 text-white/10 group-hover:text-yellow-500/20 transition-colors">
              <DollarSign className="w-12 h-12" />
            </div>
            <div className="text-white/50 text-xs font-bold uppercase tracking-wider mb-2">Estimated Pipeline</div>
            <div className="text-3xl font-extrabold">{loading ? '...' : `$${totalEstimatedBudget.toLocaleString()}`}</div>
            <div className="text-[10px] text-white/30 mt-2 font-light">Based on chosen budget floors</div>
          </div>

          {/* Card 4: Services */}
          <div className="rounded-2xl border border-white/5 bg-white/[0.02] backdrop-blur-md p-6 relative overflow-hidden group hover:border-white/10 transition-all duration-300">
            <div className="absolute right-4 top-4 text-white/10 group-hover:text-purple-500/20 transition-colors">
              <Layers className="w-12 h-12" />
            </div>
            <div className="text-white/50 text-xs font-bold uppercase tracking-wider mb-2">Conversion Status</div>
            <div className="text-3xl font-extrabold">100%</div>
            <div className="text-[10px] text-emerald-400 mt-2 font-semibold">Synced with Supabase</div>
          </div>
        </div>

        {/* Tab & Controls */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8 border-b border-white/5 pb-6">
          
          {/* Tabs */}
          <div className="flex gap-2 bg-white/5 p-1 rounded-xl border border-white/5">
            <button
              onClick={() => { setActiveTab('contacts'); setSearchQuery(''); }}
              className={`px-5 py-2.5 rounded-lg text-sm font-semibold tracking-wide transition-all cursor-pointer ${
                activeTab === 'contacts' 
                  ? 'bg-white text-black shadow-md' 
                  : 'text-white/60 hover:text-white'
              }`}
            >
              Contact Submissions ({loading ? '...' : contacts.length})
            </button>
            <button
              onClick={() => { setActiveTab('newsletter'); setSearchQuery(''); }}
              className={`px-5 py-2.5 rounded-lg text-sm font-semibold tracking-wide transition-all cursor-pointer ${
                activeTab === 'newsletter' 
                  ? 'bg-white text-black shadow-md' 
                  : 'text-white/60 hover:text-white'
              }`}
            >
              Newsletter Subscribers ({loading ? '...' : newsletter.length})
            </button>
          </div>

          {/* Search, Filter & Export */}
          <div className="flex flex-wrap items-center gap-4 w-full md:w-auto">
            
            {/* Search Input */}
            <div className="relative flex-grow md:flex-grow-0">
              <Search className="absolute left-4 top-3.5 w-4 h-4 text-white/30" />
              <input
                type="text"
                placeholder={activeTab === 'contacts' ? "Search leads..." : "Search emails..."}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full md:w-64 pl-11 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm focus:outline-none focus:border-white/20 transition-colors"
              />
            </div>

            {/* Service Filter (Only for contacts) */}
            {activeTab === 'contacts' && (
              <select
                value={serviceFilter}
                onChange={(e) => setServiceFilter(e.target.value)}
                className="px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm focus:outline-none focus:border-white/20 text-white/80 cursor-pointer"
              >
                <option value="All" className="bg-[#0c0c0e]">All Services</option>
                <option value="web-design" className="bg-[#0c0c0e]">Web Design & Store Build</option>
                <option value="email-flows" className="bg-[#0c0c0e]">Email Marketing / Flows</option>
                <option value="closed-loop" className="bg-[#0c0c0e]">Complete Closed Loop System</option>
                <option value="branding" className="bg-[#0c0c0e]">Branding & Identity</option>
              </select>
            )}

            {/* Export CSV Button */}
            <button
              onClick={() => exportToCSV(activeTab)}
              disabled={loading || (activeTab === 'contacts' ? filteredContacts.length === 0 : filteredNewsletter.length === 0)}
              className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white hover:bg-zinc-100 text-black text-sm font-semibold tracking-wide transition-all cursor-pointer disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              Export CSV
            </button>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-8 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-medium">
            Error: {error}
          </div>
        )}

        {/* Content Table / Grid */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 border border-white/5 rounded-2xl bg-white/[0.01]">
            <RefreshCw className="w-8 h-8 animate-spin text-white/40 mb-4" />
            <p className="text-white/40 text-sm">Loading database records...</p>
          </div>
        ) : activeTab === 'contacts' ? (
          filteredContacts.length === 0 ? (
            <div className="text-center py-20 border border-white/5 rounded-2xl bg-white/[0.01]">
              <Inbox className="w-12 h-12 mx-auto text-white/20 mb-4" />
              <h3 className="text-lg font-semibold">No contacts found</h3>
              <p className="text-white/40 text-sm mt-1">Matches your search query or filters.</p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-white/5 bg-white/[0.01]">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/5 bg-white/[0.02]">
                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-white/50">Date</th>
                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-white/50">Name</th>
                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-white/50">Email</th>
                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-white/50">Service Requested</th>
                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-white/50">Budget</th>
                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-white/50 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredContacts.map((c) => (
                    <tr key={c.id} className="hover:bg-white/[0.01] transition-colors group">
                      <td className="px-6 py-5 text-sm whitespace-nowrap text-white/70">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-3.5 h-3.5 text-white/40" />
                          {formatDate(c.createdAt)}
                        </div>
                      </td>
                      <td className="px-6 py-5 text-sm font-semibold whitespace-nowrap text-white">{c.name}</td>
                      <td className="px-6 py-5 text-sm whitespace-nowrap text-white/60">{c.email}</td>
                      <td className="px-6 py-5 text-sm whitespace-nowrap text-white/80">
                        <span className="inline-block px-2.5 py-1 rounded-md bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-medium">
                          {c.service === 'web-design' ? 'Web Design' :
                           c.service === 'email-flows' ? 'Email Marketing' :
                           c.service === 'closed-loop' ? 'Closed Loop System' :
                           c.service === 'branding' ? 'Branding' : c.service}
                        </span>
                      </td>
                      <td className="px-6 py-5 text-sm font-medium whitespace-nowrap text-emerald-400">
                        {c.budget === '2k-5k' ? '$2k-$5k' :
                         c.budget === '5k-10k' ? '$5k-$10k' :
                         c.budget === '10k-20k' ? '$10k-$20k' :
                         c.budget === '20k+' ? '$20k+' : c.budget}
                      </td>
                      <td className="px-6 py-5 text-sm text-right whitespace-nowrap">
                        <button
                          onClick={() => setSelectedContact(c)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 hover:text-white transition-colors cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : (
          filteredNewsletter.length === 0 ? (
            <div className="text-center py-20 border border-white/5 rounded-2xl bg-white/[0.01]">
              <Mail className="w-12 h-12 mx-auto text-white/20 mb-4" />
              <h3 className="text-lg font-semibold">No subscribers found</h3>
              <p className="text-white/40 text-sm mt-1">No subscribers matched your search criteria.</p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-white/5 bg-white/[0.01]">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/5 bg-white/[0.02]">
                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-white/50">Subscription Date</th>
                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-white/50">Subscriber Email</th>
                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-white/50 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredNewsletter.map((n, i) => (
                    <tr key={i} className="hover:bg-white/[0.01] transition-colors">
                      <td className="px-6 py-5 text-sm whitespace-nowrap text-white/70">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-3.5 h-3.5 text-white/40" />
                          {formatDate(n.createdAt)}
                        </div>
                      </td>
                      <td className="px-6 py-5 text-sm font-semibold whitespace-nowrap text-white">{n.email}</td>
                      <td className="px-6 py-5 text-sm text-right whitespace-nowrap">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium">
                          <CheckCircle2 className="w-3 h-3" />
                          Subscribed
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        )}
      </div>

      {/* Details Modal */}
      <AnimatePresence>
        {selectedContact && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedContact(null)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            
            {/* Modal Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="w-full max-w-2xl bg-[#09090d] border border-white/10 rounded-[24px] p-6 sm:p-8 relative z-10 overflow-hidden shadow-2xl"
            >
              {/* Top Row */}
              <div className="flex justify-between items-start gap-4 mb-6">
                <div>
                  <span className="inline-block px-2.5 py-1 rounded-md bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-medium mb-2">
                    {selectedContact.service === 'web-design' ? 'Web Design' :
                     selectedContact.service === 'email-flows' ? 'Email Marketing' :
                     selectedContact.service === 'closed-loop' ? 'Closed Loop System' :
                     selectedContact.service === 'branding' ? 'Branding' : selectedContact.service}
                  </span>
                  <h3 className="text-2xl font-bold">{selectedContact.name}</h3>
                </div>
                <button
                  onClick={() => setSelectedContact(null)}
                  className="w-9 h-9 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Grid Metadata */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6 p-4 rounded-xl bg-white/[0.02] border border-white/5">
                <div>
                  <span className="block text-white/40 text-[10px] font-bold uppercase tracking-wider mb-1">Email Address</span>
                  <a 
                    href={`mailto:${selectedContact.email}`}
                    className="text-sm font-medium text-white hover:underline flex items-center gap-1.5"
                  >
                    <Mail className="w-3.5 h-3.5 text-white/40" />
                    {selectedContact.email}
                  </a>
                </div>
                <div>
                  <span className="block text-white/40 text-[10px] font-bold uppercase tracking-wider mb-1">Budget Option</span>
                  <span className="text-sm font-semibold text-emerald-400 flex items-center gap-1.5">
                    <DollarSign className="w-3.5 h-3.5 text-emerald-500/50" />
                    {selectedContact.budget === '2k-5k' ? '$2,000 - $5,000' :
                     selectedContact.budget === '5k-10k' ? '$5,000 - $10,000' :
                     selectedContact.budget === '10k-20k' ? '$10,000 - $20,000' :
                     selectedContact.budget === '20k+' ? '$20,000+' : selectedContact.budget}
                  </span>
                </div>
                <div className="sm:col-span-2 pt-2 border-t border-white/5">
                  <span className="block text-white/40 text-[10px] font-bold uppercase tracking-wider mb-1">Submitted At</span>
                  <span className="text-sm text-white/80 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-white/40" />
                    {formatDate(selectedContact.createdAt)}
                  </span>
                </div>
              </div>

              {/* Message */}
              <div>
                <span className="block text-white/40 text-[10px] font-bold uppercase tracking-wider mb-2">Message Request</span>
                <div className="text-sm text-white/90 leading-relaxed bg-[#050508] p-5 rounded-xl border border-white/5 max-h-60 overflow-y-auto whitespace-pre-wrap">
                  {selectedContact.message}
                </div>
              </div>

              {/* Footer action */}
              <div className="mt-8 flex justify-end">
                <button
                  onClick={() => setSelectedContact(null)}
                  className="px-6 py-2.5 rounded-xl bg-white hover:bg-zinc-100 text-black text-sm font-semibold tracking-wide transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
