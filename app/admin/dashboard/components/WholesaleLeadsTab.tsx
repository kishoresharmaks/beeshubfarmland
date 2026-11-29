'use client';

import React, { useState, useEffect } from 'react';
import {
  Briefcase,
  Search,
  RefreshCw,
  Phone,
  MessageCircle,
  Calendar,
  MapPin,
  FileText,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Trash2,
  Edit3,
  X,
  Eye,
  Tag,
  Gift,
  Package,
  User,
  Mail,
  Check,
  Building2,
  ArrowRight,
  SlidersHorizontal,
  TrendingUp,
  IndianRupee,
  Clock,
  AlertCircle,
  ChevronDown,
} from 'lucide-react';

export type EnquiryCategory = 'WHOLESALE' | 'PRIVATE_LABEL' | 'GIFT_HAMPER' | 'GENERAL';

interface WholesaleItem {
  productId?: string;
  productName: string;
  variantName?: string;
  quantity: number;
  unit: string;
  targetPrice?: number;
}

interface WholesaleLead {
  _id: string;
  companyName: string;
  contactPerson: string;
  phone: string;
  email?: string;
  gstin?: string;
  city: string;
  pincode: string;
  enquiryCategory: EnquiryCategory;
  items: WholesaleItem[];
  orderType: string;
  notes?: string;
  status: 'NEW' | 'CONTACTED' | 'QUOTED' | 'CONVERTED' | 'REJECTED';
  adminNotes?: string;
  quotedAmount?: number;
  ipAddress?: string;
  createdAt: string;
  updatedAt?: string;
}

interface CategoryCounts {
  ALL: number;
  PRIVATE_LABEL: number;
  GIFT_HAMPER: number;
  WHOLESALE: number;
  GENERAL: number;
}

interface WholesaleLeadsTabProps {
  onLeadsUpdated?: () => void;
}

// ─── Status helpers ────────────────────────────────────────────────────────────
const STATUS_META: Record<string, { label: string; pill: string; dot: string }> = {
  NEW: {
    label: 'New Lead',
    pill: 'bg-amber-50 text-amber-700 border border-amber-200',
    dot: 'bg-amber-500',
  },
  CONTACTED: {
    label: 'Contacted',
    pill: 'bg-blue-50 text-blue-700 border border-blue-200',
    dot: 'bg-blue-500',
  },
  QUOTED: {
    label: 'Quoted',
    pill: 'bg-purple-50 text-purple-700 border border-purple-200',
    dot: 'bg-purple-500',
  },
  CONVERTED: {
    label: 'Converted',
    pill: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    dot: 'bg-emerald-500',
  },
  REJECTED: {
    label: 'Rejected',
    pill: 'bg-rose-50 text-rose-700 border border-rose-200',
    dot: 'bg-rose-500',
  },
};

const CATEGORY_META: Record<string, { label: string; color: string; bg: string }> = {
  WHOLESALE: { label: 'Bulk Wholesale', color: 'text-amber-700', bg: 'bg-amber-50 border-amber-200' },
  PRIVATE_LABEL: { label: 'Private Label', color: 'text-indigo-700', bg: 'bg-indigo-50 border-indigo-200' },
  GIFT_HAMPER: { label: 'Gift Hamper', color: 'text-rose-700', bg: 'bg-rose-50 border-rose-200' },
  GENERAL: { label: 'General Enquiry', color: 'text-emerald-700', bg: 'bg-emerald-50 border-emerald-200' },
};

function getStatusSelect(status: string) {
  switch (status) {
    case 'NEW': return 'bg-amber-50 text-amber-700 border-amber-300';
    case 'CONTACTED': return 'bg-blue-50 text-blue-700 border-blue-300';
    case 'QUOTED': return 'bg-purple-50 text-purple-700 border-purple-300';
    case 'CONVERTED': return 'bg-emerald-50 text-emerald-700 border-emerald-300';
    case 'REJECTED': return 'bg-rose-50 text-rose-700 border-rose-300';
    default: return 'bg-slate-50 text-slate-700 border-slate-300';
  }
}

function buildWhatsAppLink(lead: WholesaleLead) {
  const cleanPhone = lead.phone.replace(/\D/g, '');
  let text = '';
  if (lead.enquiryCategory === 'PRIVATE_LABEL') {
    text = `Hello ${lead.contactPerson},\n\nThis is BeesHub Farmland Commercial Desk regarding your Private Label inquiry for ${lead.companyName}.\nWe reviewed your packaging requirements for ${lead.items.map((i) => `${i.productName} (${i.quantity} ${i.unit})`).join(', ')}.\n\nCould we connect on your custom jar and bottling specifications?`;
  } else if (lead.enquiryCategory === 'GIFT_HAMPER') {
    text = `Hello ${lead.contactPerson},\n\nThis is BeesHub Farmland Gifting Desk regarding your event gift hamper inquiry for ${lead.companyName}.\nWe received your request for ${lead.items.map((i) => `${i.productName} (${i.quantity} ${i.unit})`).join(', ')}.\n\nCould we discuss the event schedule and personalized chest engraving?`;
  } else if (lead.enquiryCategory === 'GENERAL') {
    const itemsText = lead.items
      .map((i) => `${i.productName}${i.variantName ? ` (${i.variantName})` : ''} × ${i.quantity}`)
      .join(', ');
    text = `Hello ${lead.contactPerson},\n\nThank you for reaching out to BeesHub Farmland. We received your enquiry for ${itemsText || 'our products'}${lead.notes ? ` ("${lead.notes}")` : ''}.\n\nHow can we best assist you today?`;
  } else {
    text = `Hello ${lead.contactPerson},\n\nThis is BeesHub Farmland Trade Desk regarding your bulk wholesale inquiry for ${lead.companyName}.\nWe have reviewed your request for ${lead.items.map((i) => `${i.productName} (${i.quantity} ${i.unit})`).join(', ')}.\n\nCould we discuss batch COA details, delivery timeline, and commercial pricing?`;
  }
  return `https://wa.me/91${cleanPhone.slice(-10)}?text=${encodeURIComponent(text)}`;
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

// ─── Enquiry Card ──────────────────────────────────────────────────────────────
function EnquiryCard({
  lead,
  onView,
  onEdit,
  onStatusChange,
  onDelete,
}: {
  lead: WholesaleLead;
  onView: () => void;
  onEdit: () => void;
  onStatusChange: (id: string, status: string) => void;
  onDelete: (id: string) => void;
}) {
  const st = STATUS_META[lead.status] || STATUS_META.NEW;
  const cat = CATEGORY_META[lead.enquiryCategory] || CATEGORY_META.WHOLESALE;
  const waLink = buildWhatsAppLink(lead);

  return (
    <div className="bg-white rounded-2xl border border-[#E8EDF2] hover:border-[#163B5C]/20 hover:shadow-md transition-all duration-200 overflow-hidden group">
      {/* Top bar: category color accent */}
      <div className={`h-1 ${lead.enquiryCategory === 'WHOLESALE' ? 'bg-amber-400' : lead.enquiryCategory === 'PRIVATE_LABEL' ? 'bg-indigo-400' : lead.enquiryCategory === 'GIFT_HAMPER' ? 'bg-rose-400' : 'bg-emerald-400'}`} />

      <div className="p-4 space-y-3">
        {/* Row 1: Category + Status + Time */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${cat.bg} ${cat.color}`}>
              {lead.enquiryCategory === 'WHOLESALE' && <Package className="w-3 h-3" />}
              {lead.enquiryCategory === 'PRIVATE_LABEL' && <Tag className="w-3 h-3" />}
              {lead.enquiryCategory === 'GIFT_HAMPER' && <Gift className="w-3 h-3" />}
              {lead.enquiryCategory === 'GENERAL' && <MessageCircle className="w-3 h-3" />}
              {cat.label}
            </span>
            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${st.pill}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
              {st.label}
            </span>
          </div>
          <span className="text-[10px] text-[#64748B] flex items-center gap-1 shrink-0">
            <Clock className="w-3 h-3" />
            {timeAgo(lead.createdAt)}
          </span>
        </div>

        {/* Row 2: Company + Contact */}
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#163B5C]/8 flex items-center justify-center shrink-0 font-black text-[#163B5C] text-sm">
            {lead.companyName.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="font-heading font-extrabold text-[#163B5C] text-sm leading-tight truncate">
              {lead.companyName}
            </h3>
            <div className="flex items-center gap-1 mt-0.5">
              <User className="w-3 h-3 text-[#64748B]" />
              <span className="text-[11px] text-[#64748B] truncate">{lead.contactPerson}</span>
            </div>
            <div className="flex items-center gap-1 mt-0.5">
              <MapPin className="w-3 h-3 text-[#ED3500]" />
              <span className="text-[11px] text-[#64748B]">{lead.city} - {lead.pincode}</span>
            </div>
          </div>
        </div>

        {/* Row 3: Products requested */}
        <div className="bg-[#FFFCFB] rounded-xl p-2.5 border border-[#E8EDF2]">
          <div className="text-[10px] uppercase font-bold text-[#64748B] tracking-wider mb-1.5">
            Requested Items
          </div>
          <div className="space-y-1">
            {lead.items.slice(0, 2).map((item, idx) => (
              <div key={idx} className="flex items-center justify-between gap-2">
                <span className="text-xs text-[#163B5C] font-semibold truncate">
                  {item.productName}
                  {item.variantName && (
                    <span className="text-[#64748B] font-normal ml-1">({item.variantName})</span>
                  )}
                </span>
                <span className="text-[10px] font-black text-[#ED3500] shrink-0 bg-[#ED3500]/8 px-1.5 py-0.5 rounded-md">
                  {item.quantity} {item.unit}
                </span>
              </div>
            ))}
            {lead.items.length > 2 && (
              <div className="text-[10px] text-[#64748B] font-semibold">
                +{lead.items.length - 2} more items
              </div>
            )}
          </div>
        </div>

        {/* Row 4: Notes snippet */}
        {lead.notes && (
          <p className="text-[11px] text-[#64748B] italic line-clamp-1 leading-relaxed">
            &ldquo;{lead.notes}&rdquo;
          </p>
        )}

        {/* Row 5: Quote amount if set */}
        {lead.quotedAmount ? (
          <div className="flex items-center gap-1.5 text-emerald-700 font-extrabold text-xs bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-1.5">
            <IndianRupee className="w-3.5 h-3.5" />
            <span>Quoted: ₹{lead.quotedAmount.toLocaleString('en-IN')}</span>
          </div>
        ) : null}

        {/* Admin notes snippet */}
        {lead.adminNotes && (
          <div className="text-[10px] text-slate-500 bg-slate-50 rounded-xl px-2.5 py-1.5 border border-slate-100 line-clamp-1">
            📋 {lead.adminNotes}
          </div>
        )}

        {/* Row 6: Actions */}
        <div className="flex items-center gap-1.5 pt-1 border-t border-[#E8EDF2]">
          {/* Status inline select */}
          <select
            value={lead.status}
            onChange={(e) => onStatusChange(lead._id, e.target.value)}
            onClick={(e) => e.stopPropagation()}
            className={`flex-1 px-2 py-1.5 rounded-lg text-[10px] font-bold border focus:outline-none cursor-pointer ${getStatusSelect(lead.status)}`}
          >
            <option value="NEW">New Lead</option>
            <option value="CONTACTED">Contacted</option>
            <option value="QUOTED">Quoted</option>
            <option value="CONVERTED">Converted</option>
            <option value="REJECTED">Rejected</option>
          </select>

          <button
            onClick={onView}
            className="p-2 rounded-lg bg-[#163B5C]/8 text-[#163B5C] hover:bg-[#163B5C] hover:text-white transition-colors"
            title="View Full Details"
          >
            <Eye className="w-3.5 h-3.5" />
          </button>

          <a
            href={`tel:${lead.phone.replace(/\D/g, '')}`}
            className="p-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-500 hover:text-white transition-colors"
            title="Call Now"
          >
            <Phone className="w-3.5 h-3.5" />
          </a>

          <a
            href={waLink}
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-500 hover:text-white transition-colors"
            title="WhatsApp"
          >
            <MessageCircle className="w-3.5 h-3.5" />
          </a>

          <button
            onClick={() => onDelete(lead._id)}
            className="p-2 rounded-lg bg-rose-50 text-rose-500 hover:bg-rose-500 hover:text-white transition-colors"
            title="Delete"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main Component ────────────────────────────────────────────────────────────
export default function WholesaleLeadsTab({ onLeadsUpdated }: WholesaleLeadsTabProps) {
  const [leads, setLeads] = useState<WholesaleLead[]>([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | EnquiryCategory>('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalLeads, setTotalLeads] = useState(0);
  const [showStatusFilter, setShowStatusFilter] = useState(false);

  const [categoryCounts, setCategoryCounts] = useState<CategoryCounts>({
    ALL: 0, PRIVATE_LABEL: 0, GIFT_HAMPER: 0, WHOLESALE: 0, GENERAL: 0,
  });

  // Modal 1: Full Detail
  const [inspectingLead, setInspectingLead] = useState<WholesaleLead | null>(null);
  const [detailNotes, setDetailNotes] = useState('');
  const [detailQuotedAmount, setDetailQuotedAmount] = useState<string | number>('');
  const [detailStatus, setDetailStatus] = useState<string>('NEW');
  const [detailCategory, setDetailCategory] = useState<EnquiryCategory>('WHOLESALE');
  const [savingDetails, setSavingDetails] = useState(false);

  // Modal 2: Quick Edit
  const [editingLead, setEditingLead] = useState<WholesaleLead | null>(null);
  const [editNotes, setEditNotes] = useState('');
  const [editQuotedAmount, setEditQuotedAmount] = useState<string | number>('');
  const [savingEdit, setSavingEdit] = useState(false);

  const fetchLeads = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (categoryFilter !== 'ALL') params.set('category', categoryFilter);
      if (statusFilter !== 'ALL') params.set('status', statusFilter);
      if (searchQuery.trim()) params.set('search', searchQuery.trim());
      params.set('page', page.toString());
      params.set('limit', '15');

      const res = await fetch(`/api/admin/wholesale?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setLeads(data.data);
        setTotalPages(data.totalPages || 1);
        setTotalLeads(data.total || 0);
        if (data.categoryCounts) setCategoryCounts(data.categoryCounts);
        if (onLeadsUpdated) onLeadsUpdated();
      }
    } catch (err) {
      console.error('Failed to load enquiries:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchLeads(); }, [categoryFilter, statusFilter, page]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchLeads();
  };

  const handleStatusChange = async (id: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/admin/wholesale/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json();
      if (data.success) {
        setLeads((prev) => prev.map((l) => l._id === id ? { ...l, status: newStatus as any } : l));
        if (inspectingLead?._id === id) {
          setInspectingLead((prev) => prev ? { ...prev, status: newStatus as any } : null);
          setDetailStatus(newStatus);
        }
        if (onLeadsUpdated) onLeadsUpdated();
      }
    } catch (err) { console.error(err); }
  };

  const handleDeleteLead = async (id: string) => {
    if (!confirm('Permanently remove this enquiry?')) return;
    try {
      const res = await fetch(`/api/admin/wholesale/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        setLeads((prev) => prev.filter((l) => l._id !== id));
        if (inspectingLead?._id === id) setInspectingLead(null);
        if (onLeadsUpdated) onLeadsUpdated();
      }
    } catch (err) { console.error(err); }
  };

  const handleOpenDetails = (lead: WholesaleLead) => {
    setInspectingLead(lead);
    setDetailNotes(lead.adminNotes || '');
    setDetailQuotedAmount(lead.quotedAmount || '');
    setDetailStatus(lead.status || 'NEW');
    setDetailCategory(lead.enquiryCategory || 'WHOLESALE');
  };

  const handleSaveDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inspectingLead) return;
    setSavingDetails(true);
    try {
      const res = await fetch(`/api/admin/wholesale/${inspectingLead._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: detailStatus,
          adminNotes: detailNotes.trim(),
          quotedAmount: detailQuotedAmount ? Number(detailQuotedAmount) : 0,
          enquiryCategory: detailCategory,
        }),
      });
      const data = await res.json();
      if (data.success) {
        const updated = data.data;
        setLeads((prev) => prev.map((l) => l._id === inspectingLead._id ? { ...l, ...updated } : l));
        setInspectingLead({ ...inspectingLead, ...updated });
        fetchLeads();
      }
    } catch (err) { console.error(err); }
    finally { setSavingDetails(false); }
  };

  const handleOpenEdit = (lead: WholesaleLead) => {
    setEditingLead(lead);
    setEditNotes(lead.adminNotes || '');
    setEditQuotedAmount(lead.quotedAmount || '');
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLead) return;
    setSavingEdit(true);
    try {
      const res = await fetch(`/api/admin/wholesale/${editingLead._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          adminNotes: editNotes.trim(),
          quotedAmount: editQuotedAmount ? Number(editQuotedAmount) : 0,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setLeads((prev) => prev.map((l) => l._id === editingLead._id
          ? { ...l, adminNotes: editNotes.trim(), quotedAmount: editQuotedAmount ? Number(editQuotedAmount) : 0 }
          : l
        ));
        setEditingLead(null);
      }
    } catch (err) { console.error(err); }
    finally { setSavingEdit(false); }
  };

  // ─── Category tab definitions ────────────────────────────────────────────────
  const TABS = [
    { id: 'ALL', label: 'All', count: categoryCounts.ALL, icon: Briefcase },
    { id: 'WHOLESALE', label: 'Wholesale', count: categoryCounts.WHOLESALE, icon: Package },
    { id: 'PRIVATE_LABEL', label: 'Private Label', count: categoryCounts.PRIVATE_LABEL, icon: Tag },
    { id: 'GIFT_HAMPER', label: 'Gift Hampers', count: categoryCounts.GIFT_HAMPER, icon: Gift },
    { id: 'GENERAL', label: 'General', count: categoryCounts.GENERAL, icon: MessageCircle },
  ];

  const STATUS_PILLS = ['ALL', 'NEW', 'CONTACTED', 'QUOTED', 'CONVERTED', 'REJECTED'];
  const STATUS_PILL_LABEL: Record<string, string> = {
    ALL: 'All', NEW: 'New', CONTACTED: 'Contacted', QUOTED: 'Quoted',
    CONVERTED: 'Converted', REJECTED: 'Rejected',
  };

  // ─── Stats strip ─────────────────────────────────────────────────────────────
  const newCount = leads.filter((l) => l.status === 'NEW').length;
  const convertedCount = leads.filter((l) => l.status === 'CONVERTED').length;

  return (
    <div className="space-y-5">
      {/* ══════════════════════════════════════════════════════════════════
          HEADER
      ══════════════════════════════════════════════════════════════════ */}
      <div className="bg-gradient-to-br from-[#163B5C] to-[#1e4f7a] rounded-3xl p-5 text-white">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-white/15 flex items-center justify-center">
              <Briefcase className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h2 className="font-heading font-extrabold text-lg leading-tight">Enquiries & Leads</h2>
              <p className="text-xs text-blue-200 mt-0.5">
                {categoryCounts.ALL} total · {newCount} new · {convertedCount} converted
              </p>
            </div>
          </div>

          {/* Search */}
          <form onSubmit={handleSearchSubmit} className="relative w-full sm:w-72">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-blue-300" />
            <input
              type="text"
              placeholder="Search company, buyer, phone, city…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-white/10 border border-white/20 rounded-xl text-xs text-white placeholder:text-blue-300 focus:outline-none focus:border-amber-300"
            />
          </form>

          <button
            onClick={() => { setPage(1); fetchLeads(); }}
            className="p-2.5 rounded-xl bg-white/10 border border-white/20 hover:bg-white/20 transition-colors shrink-0"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════════
          CATEGORY TAB BAR
      ══════════════════════════════════════════════════════════════════ */}
      <div className="bg-white rounded-2xl border border-[#E8EDF2] p-1.5">
        <div className="flex items-center gap-1 overflow-x-auto scrollbar-none">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = categoryFilter === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => { setCategoryFilter(tab.id as any); setPage(1); }}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-[#163B5C] text-white shadow-sm'
                    : 'text-[#64748B] hover:text-[#163B5C] hover:bg-slate-50'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-amber-300' : ''}`} />
                <span>{tab.label}</span>
                <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-black ${
                  isActive ? 'bg-white/20' : 'bg-slate-100'
                }`}>
                  {tab.count}
                </span>
              </button>
            );
          })}

          {/* Status filter toggle */}
          <div className="ml-auto relative shrink-0">
            <button
              onClick={() => setShowStatusFilter((v) => !v)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all border ${
                statusFilter !== 'ALL'
                  ? 'bg-[#ED3500] text-white border-[#ED3500]'
                  : 'text-[#64748B] border-[#E8EDF2] hover:bg-slate-50'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>{statusFilter === 'ALL' ? 'Filter' : STATUS_PILL_LABEL[statusFilter]}</span>
              <ChevronDown className={`w-3 h-3 transition-transform ${showStatusFilter ? 'rotate-180' : ''}`} />
            </button>
            {showStatusFilter && (
              <div className="absolute right-0 top-full mt-1 bg-white border border-[#E8EDF2] rounded-2xl shadow-xl p-2 z-10 min-w-[150px] space-y-1">
                {STATUS_PILLS.map((st) => (
                  <button
                    key={st}
                    onClick={() => { setStatusFilter(st); setPage(1); setShowStatusFilter(false); }}
                    className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-left transition-colors ${
                      statusFilter === st ? 'bg-[#163B5C] text-white' : 'text-[#64748B] hover:bg-slate-50'
                    }`}
                  >
                    {st !== 'ALL' && (
                      <span className={`w-2 h-2 rounded-full ${STATUS_META[st]?.dot || 'bg-slate-300'}`} />
                    )}
                    {STATUS_PILL_LABEL[st]}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════════
          LEADS GRID
      ══════════════════════════════════════════════════════════════════ */}
      {loading ? (
        <div className="bg-white rounded-3xl border border-[#E8EDF2] p-16 text-center space-y-3">
          <RefreshCw className="w-8 h-8 text-[#ED3500] animate-spin mx-auto" />
          <p className="text-xs text-[#64748B] font-semibold">Loading enquiries…</p>
        </div>
      ) : leads.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#E8EDF2] p-16 text-center space-y-3">
          <div className="w-16 h-16 rounded-3xl bg-slate-100 flex items-center justify-center mx-auto">
            <Briefcase className="w-7 h-7 text-slate-400" />
          </div>
          <h3 className="font-heading font-bold text-[#163B5C]">No enquiries found</h3>
          <p className="text-xs text-[#64748B]">
            {searchQuery
              ? 'Try a different search query or clear your filters.'
              : 'No leads match the selected filters.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {leads.map((lead) => (
            <EnquiryCard
              key={lead._id}
              lead={lead}
              onView={() => handleOpenDetails(lead)}
              onEdit={() => handleOpenEdit(lead)}
              onStatusChange={handleStatusChange}
              onDelete={handleDeleteLead}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="bg-white rounded-2xl border border-[#E8EDF2] px-4 py-3 flex items-center justify-between text-xs text-[#64748B]">
          <span>
            Page <strong className="text-[#163B5C]">{page}</strong> of <strong className="text-[#163B5C]">{totalPages}</strong>
            &nbsp;· {totalLeads} total
          </span>
          <div className="flex items-center gap-1.5">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="p-2 rounded-xl border border-[#E8EDF2] disabled:opacity-40 hover:bg-[#FFFCFB] transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="p-2 rounded-xl border border-[#E8EDF2] disabled:opacity-40 hover:bg-[#FFFCFB] transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════
          MODAL 1 — FULL DETAIL SLIDE-OVER
      ══════════════════════════════════════════════════════════════════ */}
      {inspectingLead && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-end bg-black/50 backdrop-blur-xs" onClick={() => setInspectingLead(null)}>
          <div
            className="bg-white w-full sm:w-[600px] h-full sm:h-auto sm:max-h-[95vh] rounded-t-3xl sm:rounded-3xl sm:mr-4 flex flex-col shadow-2xl overflow-hidden animate-in slide-in-from-right duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="bg-[#163B5C] px-5 py-4 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center font-black text-white text-sm">
                  {inspectingLead.companyName.charAt(0).toUpperCase()}
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-heading font-extrabold text-white text-base">
                      {inspectingLead.companyName}
                    </h3>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${CATEGORY_META[inspectingLead.enquiryCategory]?.bg} ${CATEGORY_META[inspectingLead.enquiryCategory]?.color}`}>
                      {CATEGORY_META[inspectingLead.enquiryCategory]?.label}
                    </span>
                  </div>
                  <p className="text-[11px] text-blue-200 mt-0.5">
                    #{inspectingLead._id.slice(-6).toUpperCase()} · {formatDate(inspectingLead.createdAt)}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setInspectingLead(null)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-5 overflow-y-auto flex-1 space-y-5 text-xs text-[#163B5C]">

              {/* Quick status/category bar */}
              <div className="grid grid-cols-2 gap-3 p-4 rounded-2xl bg-[#FFFCFB] border border-[#E8EDF2]">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-[#64748B] mb-1">Status</label>
                  <select
                    value={detailStatus}
                    onChange={(e) => setDetailStatus(e.target.value)}
                    className={`w-full px-3 py-1.5 rounded-xl border text-xs font-bold focus:outline-none ${getStatusSelect(detailStatus)}`}
                  >
                    <option value="NEW">New Lead</option>
                    <option value="CONTACTED">Contacted</option>
                    <option value="QUOTED">Quoted</option>
                    <option value="CONVERTED">Converted</option>
                    <option value="REJECTED">Rejected</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-[#64748B] mb-1">Category</label>
                  <select
                    value={detailCategory}
                    onChange={(e) => setDetailCategory(e.target.value as EnquiryCategory)}
                    className="w-full px-3 py-1.5 bg-white border border-[#E8EDF2] rounded-xl text-xs font-bold focus:outline-none"
                  >
                    <option value="WHOLESALE">Bulk Wholesale</option>
                    <option value="PRIVATE_LABEL">Private Label & Bottling</option>
                    <option value="GIFT_HAMPER">Wedding & Event Hampers</option>
                    <option value="GENERAL">General Customer Enquiry</option>
                  </select>
                </div>
              </div>

              {/* Contact info */}
              <div className="p-4 rounded-2xl border border-[#E8EDF2] bg-white space-y-3">
                <h4 className="font-heading font-extrabold text-[11px] uppercase tracking-wider text-[#163B5C] flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-[#ED3500]" /> Contact Details
                </h4>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <span className="text-[10px] uppercase text-[#64748B] font-semibold block mb-0.5">Company</span>
                    <strong className="text-sm text-[#163B5C]">{inspectingLead.companyName}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase text-[#64748B] font-semibold block mb-0.5">Contact Person</span>
                    <span className="font-medium">{inspectingLead.contactPerson}</span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase text-[#64748B] font-semibold block mb-0.5">Phone</span>
                    <div className="flex items-center gap-1.5">
                      <a href={`tel:${inspectingLead.phone.replace(/\D/g, '')}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#163B5C] font-bold transition-colors">
                        <Phone className="w-3 h-3" /> {inspectingLead.phone}
                      </a>
                    </div>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase text-[#64748B] font-semibold block mb-0.5">WhatsApp</span>
                    <a href={buildWhatsAppLink(inspectingLead)} target="_blank" rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold transition-colors">
                      <MessageCircle className="w-3 h-3" /> Message
                    </a>
                  </div>
                  {inspectingLead.email && (
                    <div className="col-span-2">
                      <span className="text-[10px] uppercase text-[#64748B] font-semibold block mb-0.5">Email</span>
                      <a href={`mailto:${inspectingLead.email}`} className="text-blue-600 hover:underline flex items-center gap-1">
                        <Mail className="w-3 h-3" /> {inspectingLead.email}
                      </a>
                    </div>
                  )}
                  <div>
                    <span className="text-[10px] uppercase text-[#64748B] font-semibold block mb-0.5">Location</span>
                    <span className="flex items-center gap-1"><MapPin className="w-3 h-3 text-[#ED3500]" /> {inspectingLead.city} - {inspectingLead.pincode}</span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase text-[#64748B] font-semibold block mb-0.5">GSTIN</span>
                    {inspectingLead.gstin
                      ? <span className="font-mono font-bold text-blue-600">{inspectingLead.gstin}</span>
                      : <span className="text-slate-400">Not provided</span>}
                  </div>
                </div>
              </div>

              {/* Items */}
              <div className="p-4 rounded-2xl border border-[#E8EDF2] bg-white space-y-3">
                <h4 className="font-heading font-extrabold text-[11px] uppercase tracking-wider text-[#163B5C] flex items-center gap-1.5">
                  <Package className="w-3.5 h-3.5 text-[#ED3500]" /> Items & Requirements
                </h4>
                <div>
                  <span className="text-[10px] uppercase text-[#64748B] font-semibold block mb-1.5">Order Type</span>
                  <span className="px-2.5 py-1 rounded-lg bg-slate-100 font-bold text-[#163B5C] inline-block">
                    {inspectingLead.orderType === 'MONTHLY_RECURRING'
                      ? 'Monthly Recurring Supply'
                      : inspectingLead.orderType === 'CONTRACT_FARMING'
                      ? 'Contract Farming'
                      : 'One-Time Consignment'}
                  </span>
                </div>
                <div className="border border-[#E8EDF2] rounded-xl divide-y divide-[#E8EDF2] overflow-hidden">
                  {inspectingLead.items.map((it, idx) => (
                    <div key={idx} className="p-3 flex items-center justify-between bg-[#FFFCFB]">
                      <div>
                        <div className="font-bold text-[#163B5C] flex items-center flex-wrap gap-1.5">
                          <span>{it.productName}</span>
                          {it.variantName && (
                            <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10px] font-bold">
                              {it.variantName}
                            </span>
                          )}
                        </div>
                        {it.targetPrice && (
                          <div className="text-[10px] text-emerald-600 mt-0.5">
                            Target: ₹{it.targetPrice}/{it.unit}
                          </div>
                        )}
                      </div>
                      <span className="px-2 py-0.5 rounded-md bg-[#ED3500]/10 text-[#ED3500] font-black">
                        {it.quantity} {it.unit}
                      </span>
                    </div>
                  ))}
                </div>
                {inspectingLead.notes && (
                  <div>
                    <span className="text-[10px] uppercase text-[#64748B] font-semibold block mb-1">Customer Notes</span>
                    <div className="p-3 rounded-xl bg-amber-50/50 border border-amber-200/60 leading-relaxed whitespace-pre-wrap">
                      {inspectingLead.notes}
                    </div>
                  </div>
                )}
              </div>

              {/* Admin desk */}
              <form onSubmit={handleSaveDetails} className="p-4 rounded-2xl border border-indigo-100 bg-indigo-50/30 space-y-3">
                <h4 className="font-heading font-extrabold text-[11px] uppercase tracking-wider text-indigo-900 flex items-center gap-1.5">
                  <Edit3 className="w-3.5 h-3.5 text-indigo-600" /> Admin Desk
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-[#163B5C] mb-1">Quoted Amount (₹)</label>
                    <input
                      type="number"
                      placeholder="e.g. 85000"
                      value={detailQuotedAmount}
                      onChange={(e) => setDetailQuotedAmount(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-[#E8EDF2] rounded-xl focus:outline-none focus:border-[#ED3500]"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-[#163B5C] mb-1">Quick Status</label>
                    <select
                      value={detailStatus}
                      onChange={(e) => setDetailStatus(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-[#E8EDF2] rounded-xl font-bold focus:outline-none focus:border-[#ED3500]"
                    >
                      <option value="NEW">New Lead</option>
                      <option value="CONTACTED">Contacted</option>
                      <option value="QUOTED">Quoted</option>
                      <option value="CONVERTED">Converted</option>
                      <option value="REJECTED">Rejected</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block font-bold text-[#163B5C] mb-1">Internal Notes & Follow-up Log</label>
                  <textarea
                    rows={3}
                    placeholder="e.g. Sample box shipped DTDC #12345. Follow up Friday."
                    value={detailNotes}
                    onChange={(e) => setDetailNotes(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-[#E8EDF2] rounded-xl focus:outline-none focus:border-[#ED3500]"
                  />
                </div>
                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={() => handleDeleteLead(inspectingLead._id)}
                    className="text-rose-600 hover:text-rose-700 font-bold flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </button>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setInspectingLead(null)}
                      className="px-4 py-2 rounded-xl border border-[#E8EDF2] font-bold text-[#64748B] hover:bg-white"
                    >
                      Close
                    </button>
                    <button
                      type="submit"
                      disabled={savingDetails}
                      className="px-5 py-2 rounded-xl bg-[#ED3500] hover:bg-[#D02E00] text-white font-extrabold uppercase tracking-wider shadow-md flex items-center gap-1.5"
                    >
                      {savingDetails ? (
                        <><RefreshCw className="w-3.5 h-3.5 animate-spin" /> Saving…</>
                      ) : (
                        <><Check className="w-3.5 h-3.5" /> Save Changes</>
                      )}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════
          MODAL 2 — QUICK EDIT
      ══════════════════════════════════════════════════════════════════ */}
      {editingLead && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full border border-[#E8EDF2] shadow-2xl space-y-4 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-[#E8EDF2] pb-3">
              <div className="flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-[#ED3500]" />
                <h4 className="font-extrabold text-[#163B5C]">Update Quotation</h4>
              </div>
              <button onClick={() => setEditingLead(null)} className="p-1 rounded-full text-slate-400 hover:text-[#163B5C]">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="text-xs text-[#64748B]">
              Lead: <strong className="text-[#163B5C]">{editingLead.companyName}</strong> ({editingLead.contactPerson})
            </div>
            <form onSubmit={handleSaveEdit} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-[#163B5C] mb-1">Quoted Amount (₹)</label>
                <input
                  type="number"
                  placeholder="e.g. 75000"
                  value={editQuotedAmount}
                  onChange={(e) => setEditQuotedAmount(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#FFFCFB] border border-[#E8EDF2] rounded-xl focus:outline-none focus:border-[#ED3500]"
                />
              </div>
              <div>
                <label className="block font-bold text-[#163B5C] mb-1">Internal Notes</label>
                <textarea
                  rows={3}
                  placeholder="e.g. Sample shipped via DTDC. Follow up Monday."
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#FFFCFB] border border-[#E8EDF2] rounded-xl focus:outline-none focus:border-[#ED3500]"
                />
              </div>
              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingLead(null)}
                  className="px-4 py-2 rounded-xl border border-[#E8EDF2] font-bold text-[#64748B]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="px-5 py-2 rounded-xl bg-[#ED3500] hover:bg-[#D02E00] text-white font-extrabold uppercase tracking-wider shadow-md"
                >
                  {savingEdit ? 'Saving…' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
