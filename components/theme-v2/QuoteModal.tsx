'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Briefcase,
  Building2,
  User,
  Phone,
  Mail,
  MapPin,
  Plus,
  Trash2,
  CheckCircle2,
  MessageCircle,
  AlertCircle,
  Loader2,
  HelpCircle,
  Package,
  Tag,
  Gift,
  Check,
} from 'lucide-react';
import { useStore, EnquiryCategory } from '@/context/StoreContext';
import {
  formatProductDisplayName,
  formatVariantLabel,
  isEnquiryOnlyProduct,
} from '@/lib/productFormatting';

interface FormItem {
  productId: string;
  productName: string;
  variantName?: string;
  isCustom?: boolean;
  quantity: number | string;
  unit: 'KG' | 'LITRE' | 'CASES' | 'PIECES';
  targetPrice?: number | string;
}

const defaultCatalogFallback = [
  { _id: 'cat-1', name: 'Nendran Banana Powder', category: 'Powder' },
  { _id: 'cat-2', name: 'Red Banana Powder', category: 'Powder' },
  { _id: 'cat-3', name: 'Moringai Leaf Powder', category: 'Powder' },
  { _id: 'cat-4', name: 'Sweet Potato Powder', category: 'Powder' },
  { _id: 'cat-5', name: 'Dates Natural Powder', category: 'Powder' },
  { _id: 'cat-6', name: 'Beetroot & Carrot Powder', category: 'Powder' },
  { _id: 'cat-7', name: 'Pure Forest Honey', category: 'Healthy Foods' },
  { _id: 'cat-8', name: 'Cold Pressed Virgin Coconut Oil', category: 'Oil' },
  { _id: 'cat-9', name: 'Cold Pressed Sesame Oil', category: 'Oil' },
  { _id: 'cat-10', name: 'Cold Pressed Groundnuts Oil', category: 'Oil' },
  { _id: 'cat-11', name: 'Makhana (Fox Nut) Grade 6', category: 'Product' },
  { _id: 'cat-12', name: 'Moringai Powder Capsules', category: 'Product (White Label)' },
  { _id: 'cat-13', name: 'Private Label & Custom Packaging', category: 'B2B Services' },
  { _id: 'cat-14', name: 'Wedding & Event Gift Hampers', category: 'Gifting' },
];

/**
 * Section R: Unified Enquiry & Quotation Modal
 * Supports 4 distinct categories:
 * 1. PRIVATE_LABEL: Turnkey private labeling, custom bottling, jar series
 * 2. GIFT_HAMPER: Bespoke event, wedding return gifts, corporate hampers
 * 3. WHOLESALE: Direct bulk farmgate raw honey, oils, superfood powders
 * 4. GENERAL: Normal customer questions, retail support & apiary info
 */
export default function QuoteModal() {
  const {
    isQuoteModalOpen,
    setIsQuoteModalOpen,
    quoteModalInitialProduct,
    setQuoteModalInitialProduct,
    quoteModalInitialProductId,
    setQuoteModalInitialProductId,
    quoteModalInitialVariant,
    setQuoteModalInitialVariant,
    quoteModalCategory,
    setQuoteModalCategory,
    products,
    companyConfig,
    showToast,
    isSingapore,
    regionContact,
  } = useStore();

  // Enquiry Category State: WHOLESALE | PRIVATE_LABEL | GIFT_HAMPER | GENERAL
  const [enquiryCategory, setEnquiryCategory] = useState<EnquiryCategory>('WHOLESALE');

  // Shared Fields
  const [contactPerson, setContactPerson] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');
  const [pincode, setPincode] = useState('');
  const [notes, setNotes] = useState('');
  const [honeypot, setHoneypot] = useState('');

  // Commercial / Organization Specific Fields
  const [companyName, setCompanyName] = useState('');
  const [gstin, setGstin] = useState('');
  const [orderType, setOrderType] = useState<'ONE_TIME' | 'MONTHLY_RECURRING' | 'CONTRACT_FARMING'>('ONE_TIME');
  const [items, setItems] = useState<FormItem[]>([
    {
      productId: '',
      productName: '',
      quantity: 50,
      unit: 'KG',
      targetPrice: '',
    },
  ]);

  // General Enquiry Specific Fields (Product & Variant preloaded when opened from product CTA)
  const [generalSelectedProductId, setGeneralSelectedProductId] = useState('');
  const [generalSelectedVariant, setGeneralSelectedVariant] = useState('');
  const [generalQuantity, setGeneralQuantity] = useState<number | string>(1);

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [submittedLeadId, setSubmittedLeadId] = useState<string | null>(null);

  const modalRef = useRef<HTMLDivElement>(null);

  // Catalog items for the dropdown
  const rawBaseCatalog = products && products.length > 0 ? products : defaultCatalogFallback;
  const baseCatalog = isSingapore
    ? rawBaseCatalog.filter(
        (p) => !p.name.toLowerCase().includes('private label') && !p.name.toLowerCase().includes('white label')
      )
    : rawBaseCatalog;
  const catalogList = [
    ...baseCatalog,
    ...(!isSingapore && !baseCatalog.some((p) => p.name.includes('Private Label'))
      ? [{ _id: 'cat-pl', name: 'Private Label & Custom Bottling', category: 'B2B Services' }]
      : []),
    ...(baseCatalog.some((p) => p.name.includes('Gift Hamper'))
      ? []
      : [{ _id: 'cat-gift', name: 'Wedding & Event Gift Hampers', category: 'Gifting' }]),
  ];

  // Auto-detect & pre-select appropriate category and load clicked product when modal opens
  useEffect(() => {
    if (!isQuoteModalOpen) return;

    // 1. If explicit category requested, prioritize it (B2C-only in Singapore)
    if (quoteModalCategory) {
      if (isSingapore && (quoteModalCategory === 'WHOLESALE' || quoteModalCategory === 'PRIVATE_LABEL')) {
        setEnquiryCategory('GENERAL');
      } else {
        setEnquiryCategory(quoteModalCategory);
      }
    } else if (typeof window !== 'undefined') {
      const path = window.location.pathname;
      if (isSingapore) {
        setEnquiryCategory(path.includes('/gift') ? 'GIFT_HAMPER' : 'GENERAL');
      } else if (path.includes('/private-label')) {
        setEnquiryCategory('PRIVATE_LABEL');
      } else if (path.includes('/gift')) {
        setEnquiryCategory('GIFT_HAMPER');
      } else {
        setEnquiryCategory('WHOLESALE');
      }
    }

    // 2. If a product was clicked, load it and infer category if not explicitly set
    if (quoteModalInitialProduct || quoteModalInitialProductId) {
      const target = (quoteModalInitialProduct || '').toLowerCase().trim();
      const targetId = (quoteModalInitialProductId || '').trim();

      const isPrivateLabel =
        !isSingapore &&
        (target.includes('series') ||
          target.includes('jar') ||
          target.includes('hexa') ||
          target.includes('octa') ||
          target.includes('square') ||
          target.includes('private label') ||
          target.includes('white label') ||
          target.includes('bottling'));

      const isGiftHamper =
        target.includes('hamper') ||
        target.includes('chest') ||
        target.includes('trunk') ||
        target.includes('wedding') ||
        target.includes('gala') ||
        target.includes('favor');

      if (!quoteModalCategory) {
        if (isPrivateLabel) {
          setEnquiryCategory('PRIVATE_LABEL');
        } else if (isGiftHamper) {
          setEnquiryCategory('GIFT_HAMPER');
        } else {
          setEnquiryCategory(isSingapore ? 'GENERAL' : 'WHOLESALE');
        }
      }

      const isPackagingOrHamper = isPrivateLabel || isGiftHamper;

      let matched: any = null;

      // Check ID match first (highest accuracy)
      if (targetId) {
        matched = catalogList.find((p) => String(p._id) === targetId);
      }

      // Check exact Name or formatted displayName match next
      if (!matched && target) {
        matched = catalogList.find((p) => {
          const rawLower = p.name.toLowerCase().trim();
          const dispLower = formatProductDisplayName(p.name).toLowerCase().trim();
          return rawLower === target || dispLower === target;
        });
      }

      // Check substring match against both raw name and cleaned displayName
      if (!matched && target) {
        matched = catalogList.find((p) => {
          const pName = p.name.toLowerCase().trim();
          const pDisp = formatProductDisplayName(p.name).toLowerCase().trim();
          return (
            pName.includes(target) ||
            target.includes(pName) ||
            pDisp.includes(target) ||
            target.includes(pDisp)
          );
        });
      }

      // Token-based fallback for specific multi-word SKUs
      if (!matched && target && !isPackagingOrHamper) {
        if (target.includes('dates') && target.includes('coffee')) {
          matched = catalogList.find((p) => {
            const n = p.name.toLowerCase();
            return n.includes('dates') && n.includes('coffee');
          });
        } else if (target.includes('dates') && target.includes('natural')) {
          matched = catalogList.find((p) => {
            const n = p.name.toLowerCase();
            return n.includes('dates') && n.includes('natural');
          });
        } else if (target.includes('dates') && target.includes('raw')) {
          matched = catalogList.find((p) => {
            const n = p.name.toLowerCase();
            return n.includes('dates') && n.includes('raw');
          });
        } else if (target.includes('beetroot')) {
          matched = catalogList.find((p) => p.name.toLowerCase().includes('beetroot'));
        }
      }

      if (matched) {
        const displayTitle = formatProductDisplayName(matched.name);
        const variantsList = Array.isArray((matched as any).variants) ? (matched as any).variants : [];
        let resolvedVariant = '';
        if (quoteModalInitialVariant) {
          const vMatch = variantsList.find(
            (v: any) => v.name?.trim().toLowerCase() === quoteModalInitialVariant.trim().toLowerCase()
          );
          resolvedVariant = vMatch ? vMatch.name : quoteModalInitialVariant.trim();
        } else if (variantsList.length > 0 && variantsList[0]?.name) {
          resolvedVariant = variantsList[0].name;
        }

        setItems([
          {
            productId: matched._id,
            productName: displayTitle,
            variantName: resolvedVariant,
            quantity: matched.category === 'Oil' ? 50 : isPackagingOrHamper ? 100 : 100,
            unit: matched.category === 'Oil' ? 'LITRE' : isPackagingOrHamper ? 'PIECES' : 'KG',
            targetPrice: '',
            isCustom: false,
          },
        ]);
        setGeneralSelectedProductId(matched._id);
        setGeneralSelectedVariant(resolvedVariant);
        setGeneralQuantity(1);
      } else {
        setItems([
          {
            productId: 'CUSTOM',
            productName: quoteModalInitialProduct || 'Custom Harvest / Packaging Specification',
            variantName: quoteModalInitialVariant || '',
            quantity: isPackagingOrHamper ? 100 : 50,
            unit: isPackagingOrHamper ? 'PIECES' : 'KG',
            targetPrice: '',
            isCustom: true,
          },
        ]);
        setGeneralSelectedProductId('');
        setGeneralSelectedVariant(quoteModalInitialVariant || '');
        setGeneralQuantity(1);
      }
    } else {
      setItems([
        {
          productId: '',
          productName: '',
          variantName: '',
          quantity: 50,
          unit: 'KG',
          targetPrice: '',
          isCustom: false,
        },
      ]);
      setGeneralSelectedProductId('');
      setGeneralSelectedVariant('');
      setGeneralQuantity(1);
    }
  }, [
    isQuoteModalOpen,
    quoteModalInitialProduct,
    quoteModalInitialProductId,
    quoteModalInitialVariant,
    quoteModalCategory,
    products.length,
  ]);

  const handleCloseModal = () => {
    setIsQuoteModalOpen(false);
    setQuoteModalInitialProduct(null);
    if (setQuoteModalInitialProductId) setQuoteModalInitialProductId(null);
    if (setQuoteModalInitialVariant) setQuoteModalInitialVariant(null);
    if (setQuoteModalCategory) setQuoteModalCategory(null);
    setSubmittedLeadId(null);
    setErrorMessage('');
    setNotes('');
  };

  // Focus Trap & Esc Key Listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isQuoteModalOpen) {
        handleCloseModal();
      }
    };
    if (isQuoteModalOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isQuoteModalOpen]);

  if (!isQuoteModalOpen) return null;

  const isGeneral = enquiryCategory === 'GENERAL';

  const handleAddItem = () => {
    setItems((prev) => [
      ...prev,
      {
        productId: '',
        productName: '',
        quantity: enquiryCategory === 'WHOLESALE' ? 50 : 100,
        unit: enquiryCategory === 'WHOLESALE' ? 'KG' : 'PIECES',
        targetPrice: '',
      },
    ]);
  };

  const handleRemoveItem = (index: number) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleProductSelect = (index: number, selectedId: string) => {
    setItems((prev) => {
      const copy = [...prev];
      if (selectedId === 'CUSTOM') {
        copy[index] = {
          ...copy[index],
          productId: 'CUSTOM',
          productName: '',
          isCustom: true,
        };
      } else {
        const found = catalogList.find((p) => p._id === selectedId);
        copy[index] = {
          ...copy[index],
          productId: selectedId,
          productName: found ? found.name : selectedId,
          isCustom: false,
        };
      }
      return copy;
    });
  };

  const handleItemFieldChange = (index: number, field: keyof FormItem, value: any) => {
    setItems((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: value };
      return copy;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    // Shared Validations
    if (!contactPerson.trim()) {
      setErrorMessage('Your name is required.');
      return;
    }
    if (!phone.trim()) {
      setErrorMessage(
        isSingapore
          ? 'A valid Singapore mobile number is required.'
          : 'A valid 10-digit mobile number is required.'
      );
      return;
    }

    let payload: any = {};

    if (!isGeneral) {
      // Commercial / Occasion Validations
      const companyLabel =
        enquiryCategory === 'GIFT_HAMPER'
          ? 'Occasion or organization name'
          : enquiryCategory === 'PRIVATE_LABEL'
          ? 'Brand or company name'
          : 'Company or business name';

      if (!companyName.trim()) {
        setErrorMessage(`${companyLabel} is required.`);
        return;
      }
      if (!city.trim() || !pincode.trim()) {
        setErrorMessage(
          isSingapore
            ? 'Delivery area and 6-digit postal code are required.'
            : 'Delivery city and 6-digit pincode are required.'
        );
        return;
      }

      // Check product is compulsory for B2B / Private Label / Hampers
      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        if (!it.productName.trim()) {
          setErrorMessage(`Please select or specify a product/specification for Item #${i + 1}.`);
          return;
        }
        if (!it.quantity || Number(it.quantity) <= 0) {
          setErrorMessage(`Please specify a valid quantity greater than 0 for Item #${i + 1}.`);
          return;
        }
      }

      payload = {
        inquiryType: 'B2B',
        enquiryCategory,
        companyName: companyName.trim(),
        contactPerson: contactPerson.trim(),
        phone: phone.trim(),
        email: email.trim(),
        gstin: gstin.trim().toUpperCase(),
        city: city.trim(),
        pincode: pincode.trim(),
        orderType,
        notes: notes.trim(),
        website_url: honeypot,
        items: items.map((it) => ({
          productId: it.productId || '',
          productName: it.productName.trim(),
          variantName: it.variantName ? formatVariantLabel(it.variantName) : '',
          quantity: Number(it.quantity) || 1,
          unit: it.unit,
          targetPrice: it.targetPrice ? Number(it.targetPrice) : undefined,
        })),
      };
    } else {
      // General Enquiry Validations (require message only if no product is pre-selected/chosen)
      const hasProductContext = Boolean(generalSelectedProductId || quoteModalInitialProduct);
      if (!notes.trim() && !hasProductContext) {
        setErrorMessage('Please enter your enquiry message or question.');
        return;
      }

      let generalItem: any[] = [];
      let productSummaryNote = '';
      if (generalSelectedProductId) {
        const matched = catalogList.find((p) => String(p._id) === String(generalSelectedProductId));
        const cleanTitle = matched
          ? formatProductDisplayName(matched.name)
          : quoteModalInitialProduct || generalSelectedProductId;
        const formattedVar = generalSelectedVariant ? formatVariantLabel(generalSelectedVariant) : '';
        const qtyVal = Math.max(1, Number(generalQuantity) || 1);
        generalItem = [
          {
            productId: generalSelectedProductId,
            productName: cleanTitle,
            variantName: formattedVar,
            quantity: qtyVal,
            unit: 'PIECES',
          },
        ];
        productSummaryNote = `Product Enquiry: ${cleanTitle}${formattedVar ? ` (Variant: ${formattedVar})` : ''} · Qty: ${qtyVal}`;
      } else if (quoteModalInitialProduct) {
        const cleanTitle = formatProductDisplayName(quoteModalInitialProduct);
        const formattedVar = generalSelectedVariant ? formatVariantLabel(generalSelectedVariant) : '';
        const qtyVal = Math.max(1, Number(generalQuantity) || 1);
        generalItem = [
          {
            productId: quoteModalInitialProductId || '',
            productName: cleanTitle,
            variantName: formattedVar,
            quantity: qtyVal,
            unit: 'PIECES',
          },
        ];
        productSummaryNote = `Product Enquiry: ${cleanTitle}${formattedVar ? ` (Variant: ${formattedVar})` : ''} · Qty: ${qtyVal}`;
      } else {
        generalItem = [
          {
            productId: '',
            productName: 'General Customer Enquiry',
            variantName: '',
            quantity: 1,
            unit: 'PIECES',
          },
        ];
      }

      const finalNotes = notes.trim()
        ? productSummaryNote
          ? `[General Enquiry] ${productSummaryNote} — ${notes.trim()}`
          : `[General Enquiry] ${notes.trim()}`
        : `[General Enquiry] ${productSummaryNote}`;

      payload = {
        inquiryType: 'GENERAL',
        enquiryCategory: 'GENERAL',
        companyName: companyName.trim() || contactPerson.trim() || 'Individual Customer',
        contactPerson: contactPerson.trim(),
        phone: phone.trim(),
        email: email.trim(),
        gstin: '',
        city: city.trim() || 'General Inquiry',
        pincode: pincode.trim() || '600001',
        orderType: 'ONE_TIME',
        notes: finalNotes,
        website_url: honeypot,
        items: generalItem,
      };
    }

    try {
      setSubmitting(true);

      const res = await fetch('/api/wholesale', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (data.success) {
        setSubmittedLeadId(data.id || 'SUBMITTED');
        showToast(
          enquiryCategory === 'PRIVATE_LABEL'
            ? 'Private label enquiry submitted!'
            : enquiryCategory === 'GIFT_HAMPER'
            ? 'Gift hamper enquiry submitted!'
            : enquiryCategory === 'WHOLESALE'
            ? 'Wholesale quotation request submitted!'
            : 'General enquiry submitted successfully!'
        );
      } else {
        setErrorMessage(data.message || 'Failed to submit enquiry. Please try again.');
      }
    } catch (err: any) {
      setErrorMessage('Network error while submitting. Please check your internet connection.');
    } finally {
      setSubmitting(false);
    }
  };

  const cleanStorePhone = companyConfig.phone.replace(/\D/g, '') || '9578784431';

  const categoryTitles = {
    PRIVATE_LABEL: {
      heading: 'Private Label & Custom Bottling',
      sub: 'Custom jar series (Hexa, Square, Octa), turnkey bottling, and white-label pure agro products.',
      companyPlaceholder: 'e.g. PureRoots Naturals / Your Brand Name',
      companyLabel: 'Brand or Company Name *',
      submitLabel: 'Submit Private Label Enquiry',
    },
    GIFT_HAMPER: {
      heading: 'Wedding & Event Gift Hampers',
      sub: 'Bespoke heirloom pine-wood chests and gift boxes for weddings, ceremonies, and galas.',
      companyPlaceholder: 'e.g. Arun & Divya Wedding Reception / Corporate Gala',
      companyLabel: 'Occasion or Family / Corporate Name *',
      submitLabel: 'Submit Gift Hamper Enquiry',
    },
    WHOLESALE: {
      heading: 'Request Bulk Wholesale Quotation',
      sub: 'Direct farmgate raw honey, superfood powders & cold-pressed virgin oils in commercial volumes.',
      companyPlaceholder: 'e.g. Sri Murugan Trading / PureFoods Corp',
      companyLabel: 'Company / Trade Name *',
      submitLabel: 'Submit Wholesale Quotation Request',
    },
    GENERAL: {
      heading: 'Customer & General Enquiry',
      sub: 'Have questions regarding our products, farm visits, pure honey, or orders? Let us know.',
      companyPlaceholder: 'Optional organization name',
      companyLabel: 'Organization (Optional)',
      submitLabel: 'Submit General Enquiry',
    },
  };

  const currentCopy = categoryTitles[enquiryCategory];

  const whatsappMessageTemplate = () => {
    if (enquiryCategory === 'PRIVATE_LABEL') {
      return `Hello BeesHub Farmland Team,\n\nI have submitted a Private Label & Bottling enquiry for ${companyName || 'our brand'}.\nContact: ${contactPerson} (${phone})\nRequirement: ${items.map((i) => `${i.productName} (${i.quantity} ${i.unit})`).join(', ')}\nLocation: ${city} - ${pincode}.\n\nPlease share jar catalog, MOQs, and private label bottling rates.`;
    }
    if (enquiryCategory === 'GIFT_HAMPER') {
      return `Hello BeesHub Farmland Gifting Desk,\n\nI have submitted an event gift hamper enquiry for ${companyName || 'our upcoming event'}.\nContact: ${contactPerson} (${phone})\nSelected Hampers: ${items.map((i) => `${i.productName} (${i.quantity} ${i.unit})`).join(', ')}\nDelivery: ${city} - ${pincode}.\n\nPlease share hamper customization options and bulk wedding pricing.`;
    }
    if (enquiryCategory === 'WHOLESALE') {
      return `Hello BeesHub Farmland Commercial Desk,\n\nI have submitted a wholesale quotation request for ${companyName || 'our business'}.\nContact: ${contactPerson} (${phone})\nRequirement: ${items.map((i) => `${i.productName} (${i.quantity} ${i.unit})`).join(', ')}\nDelivery: ${city} - ${pincode}.\n\nPlease share official bulk pricing and batch availability.`;
    }
    const generalProd = generalSelectedProductId
      ? catalogList.find((p) => String(p._id) === String(generalSelectedProductId))
      : null;
    const generalProdLabel = generalProd
      ? `${formatProductDisplayName(generalProd.name)}${generalSelectedVariant ? ` (${formatVariantLabel(generalSelectedVariant)})` : ''} × ${generalQuantity}`
      : quoteModalInitialProduct || '';
    return `Hello BeesHub Farmland Team,\n\nI have submitted a product enquiry on your website.\nName: ${contactPerson} (${phone})${generalProdLabel ? `\nProduct: ${generalProdLabel}` : ''}${notes ? `\nMessage: ${notes.slice(0, 150)}` : ''}\n\nPlease assist me.`;
  };

  const whatsappUrl = `${regionContact.whatsappBase}?text=${encodeURIComponent(whatsappMessageTemplate())}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
    >
      <div
        ref={modalRef}
        className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-[#E8EDF2] max-h-[92vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-200"
      >
        {/* Loading Overlay */}
        {submitting && (
          <div className="absolute inset-0 bg-white/90 backdrop-blur-xs z-50 flex flex-col items-center justify-center gap-3">
            <Loader2 className="w-8 h-8 text-[#173F2B] animate-spin" />
            <p className="font-heading font-semibold text-sm text-[#202820]">
              Sending your {enquiryCategory.toLowerCase().replace('_', ' ')} enquiry…
            </p>
          </div>
        )}

        {/* Modal Header */}
        <div className="px-6 py-5 border-b border-[#E8EDF2] bg-[#173F2B] text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/10 text-white flex items-center justify-center shrink-0">
              {enquiryCategory === 'PRIVATE_LABEL' ? (
                <Tag className="w-5 h-5 text-indigo-300" />
              ) : enquiryCategory === 'GIFT_HAMPER' ? (
                <Gift className="w-5 h-5 text-rose-300" />
              ) : enquiryCategory === 'GENERAL' ? (
                <MessageCircle className="w-5 h-5 text-emerald-300" />
              ) : (
                <Briefcase className="w-5 h-5 text-amber-300" />
              )}
            </div>
            <div>
              <h3 className="font-heading font-bold text-base sm:text-lg">
                {currentCopy.heading}
              </h3>
              <p className="text-xs text-slate-300 leading-snug">
                {currentCopy.sub}
              </p>
            </div>
          </div>
          <button
            onClick={handleCloseModal}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors shrink-0 ml-2"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6">
          {submittedLeadId ? (
            /* Success Confirmation Screen */
            <div className="py-8 text-center space-y-5">
              <div className="w-16 h-16 rounded-3xl bg-[#ECFDF5] text-[#10B981] flex items-center justify-center mx-auto border border-[#A7F3D0] shadow-sm">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div className="space-y-2">
                <h4 className="font-heading font-bold text-xl sm:text-2xl text-[#202820]">
                  {enquiryCategory === 'PRIVATE_LABEL'
                    ? 'Private Label Enquiry Received'
                    : enquiryCategory === 'GIFT_HAMPER'
                    ? 'Gift Hamper Enquiry Received'
                    : enquiryCategory === 'WHOLESALE'
                    ? 'Quotation Request Received'
                    : 'Enquiry Received Successfully'}
                </h4>
                <p className="text-xs sm:text-sm text-[#64748B] max-w-md mx-auto leading-relaxed">
                  Thank you, <strong className="text-[#202820]">{contactPerson}</strong>. Our commercial desk has received your request
                  {companyName ? (
                    <> for <strong className="text-[#202820]">{companyName}</strong></>
                  ) : null}. We will review product availability and respond within 24 hours.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-[#FFFCFB] border border-[#E8EDF2] max-w-md mx-auto text-left space-y-1.5 text-xs">
                <div className="text-[10px] font-semibold uppercase text-[#64748B]">Reference ID</div>
                <div className="font-mono font-bold text-[#202820] text-sm break-all">
                  {submittedLeadId}
                </div>
              </div>

              <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto px-6 py-3 rounded-full bg-[#25D366] hover:bg-[#20bd5a] text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-md transition-colors"
                >
                  <MessageCircle className="w-4 h-4 fill-white" />
                  <span>Connect on WhatsApp</span>
                </a>
                <button
                  onClick={handleCloseModal}
                  className="w-full sm:w-auto px-6 py-3 rounded-full bg-[#202820] hover:bg-[#0E273E] text-white font-semibold text-xs transition-colors"
                >
                  Close Window
                </button>
              </div>
            </div>
          ) : (
            /* Submission Form */
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* CATEGORY SELECTOR TABS */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-[#202820]">
                  Select Enquiry Category:
                </label>
                <div className={`grid gap-2 ${isSingapore ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-4'}`}>
                  {[
                    {
                      id: 'WHOLESALE' as EnquiryCategory,
                      label: 'Bulk Wholesale',
                      icon: Package,
                      desc: 'Raw drums & lots',
                      activeColor: 'border-amber-500 bg-amber-50/50 text-[#202820]',
                    },
                    {
                      id: 'PRIVATE_LABEL' as EnquiryCategory,
                      label: 'Private Label',
                      icon: Tag,
                      desc: 'Bottling & jars',
                      activeColor: 'border-indigo-500 bg-indigo-50/50 text-[#202820]',
                    },
                    {
                      id: 'GIFT_HAMPER' as EnquiryCategory,
                      label: 'Gift Hampers',
                      icon: Gift,
                      desc: isSingapore ? 'Festive & weddings' : 'Weddings & galas',
                      activeColor: 'border-rose-500 bg-rose-50/50 text-[#202820]',
                    },
                    {
                      id: 'GENERAL' as EnquiryCategory,
                      label: isSingapore ? 'Product Enquiry' : 'General Enquiry',
                      icon: MessageCircle,
                      desc: 'Product & info',
                      activeColor: 'border-emerald-500 bg-emerald-50/50 text-[#202820]',
                    },
                  ]
                    .filter((tab) => !isSingapore || (tab.id !== 'WHOLESALE' && tab.id !== 'PRIVATE_LABEL'))
                    .map((tab) => {
                    const Icon = tab.icon;
                    const isActive = enquiryCategory === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => {
                          setEnquiryCategory(tab.id);
                          setErrorMessage('');
                        }}
                        className={`p-3 rounded-2xl border text-left transition-all flex flex-col justify-between ${
                          isActive
                            ? `${tab.activeColor} ring-2 ring-current/20 shadow-xs`
                            : 'border-[#E8EDF2] bg-white hover:border-slate-300 text-[#64748B]'
                        }`}
                      >
                        <div className="flex items-center justify-between w-full mb-1">
                          <Icon className={`w-4 h-4 ${isActive ? 'text-[#173F2B]' : 'text-slate-400'}`} />
                          {isActive && <Check className="w-3.5 h-3.5 text-[#173F2B]" />}
                        </div>
                        <div>
                          <div className={`font-heading font-bold text-xs ${isActive ? 'text-[#202820]' : 'text-[#64748B]'}`}>
                            {tab.label}
                          </div>
                          <div className="text-[10px] text-slate-400 leading-tight">
                            {tab.desc}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Pre-selected Product & Variant Pill Banner */}
              {quoteModalInitialProduct && (
                <div className="flex items-center justify-between gap-2 p-3 rounded-2xl bg-[#FFF8F5] border border-[#FFD5C7] text-xs">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Package className="w-4 h-4 text-[#173F2B] shrink-0" />
                    <span className="text-[#202820] font-medium">Selected Item:</span>
                    <span className="font-semibold text-[#173F2B]">
                      {items[0]?.productName || quoteModalInitialProduct}
                    </span>
                    {generalSelectedVariant && (
                      <span className="px-2 py-0.5 rounded-full bg-[#173F2B] text-white text-[10px] font-bold">
                        {formatVariantLabel(generalSelectedVariant)}
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] font-medium text-[#64748B] bg-white px-2 py-0.5 rounded-md border border-[#E8EDF2] shrink-0">
                    Pre-loaded
                  </span>
                </div>
              )}

              {errorMessage && (
                <div className="p-3.5 rounded-2xl bg-rose-50 text-rose-800 border border-rose-200 text-xs font-bold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Bot Honeypot (Hidden) */}
              <div className="hidden" aria-hidden="true">
                <input
                  type="text"
                  name="website_url"
                  tabIndex={-1}
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  autoComplete="off"
                />
              </div>

              {/* Contact Person & Company / Occasion */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Contact Person Name */}
                <div>
                  <label className="block text-xs font-semibold text-[#202820] mb-1">
                    Your Full Name *
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      required
                      placeholder="e.g. Ramesh Patel"
                      value={contactPerson}
                      onChange={(e) => setContactPerson(e.target.value)}
                      className="w-full pl-9 pr-3 py-2.5 bg-[#FFFCFB] border border-[#E8EDF2] rounded-xl text-xs text-[#202820] focus:outline-none focus:border-[#173F2B]"
                    />
                  </div>
                </div>

                {/* Company / Brand / Occasion Name */}
                <div>
                  <label className="block text-xs font-semibold text-[#202820] mb-1">
                    {currentCopy.companyLabel}
                  </label>
                  <div className="relative">
                    <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      required={!isGeneral}
                      placeholder={currentCopy.companyPlaceholder}
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      className="w-full pl-9 pr-3 py-2.5 bg-[#FFFCFB] border border-[#E8EDF2] rounded-xl text-xs text-[#202820] focus:outline-none focus:border-[#173F2B]"
                    />
                  </div>
                </div>
              </div>

              {/* Phone & Email Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#202820] mb-1">
                    {isSingapore ? 'Mobile Number (+65 / 8+ Digits) *' : 'Mobile Number (10 Digits) *'}
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="tel"
                      required
                      placeholder={isSingapore ? 'e.g. +65 9123 4567' : 'e.g. 9876543210'}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full pl-9 pr-3 py-2.5 bg-[#FFFCFB] border border-[#E8EDF2] rounded-xl text-xs text-[#202820] focus:outline-none focus:border-[#173F2B]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#202820] mb-1">
                    Email Address {isGeneral ? '(Optional)' : ''}
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="email"
                      placeholder="e.g. contact@business.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-9 pr-3 py-2.5 bg-[#FFFCFB] border border-[#E8EDF2] rounded-xl text-xs text-[#202820] focus:outline-none focus:border-[#173F2B]"
                    />
                  </div>
                </div>
              </div>

              {/* Location Fields */}
              <div className={`grid grid-cols-1 gap-4 ${isSingapore ? 'sm:grid-cols-2' : 'sm:grid-cols-3'}`}>
                <div>
                  <label className="block text-xs font-semibold text-[#202820] mb-1">
                    {!isGeneral
                      ? isSingapore
                        ? 'Delivery Area / Country *'
                        : 'Delivery City *'
                      : 'City / Location (Optional)'}
                  </label>
                  <input
                    type="text"
                    required={!isGeneral}
                    placeholder={isSingapore ? 'e.g. Singapore (Tampines)' : 'e.g. Chennai'}
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3 py-2.5 bg-[#FFFCFB] border border-[#E8EDF2] rounded-xl text-xs text-[#202820] focus:outline-none focus:border-[#173F2B]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#202820] mb-1">
                    {!isGeneral
                      ? isSingapore
                        ? 'Postal Code *'
                        : 'Pincode *'
                      : isSingapore
                      ? 'Postal Code (Optional)'
                      : 'Pincode (Optional)'}
                  </label>
                  <input
                    type="text"
                    required={!isGeneral}
                    maxLength={6}
                    placeholder={isSingapore ? '520123' : '600001'}
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    className="w-full px-3 py-2.5 bg-[#FFFCFB] border border-[#E8EDF2] rounded-xl text-xs text-[#202820] focus:outline-none focus:border-[#173F2B]"
                  />
                </div>

                {!isSingapore && (
                  <div>
                    <label className="block text-xs font-semibold text-[#202820] mb-1">
                      GSTIN {!isGeneral ? '(Optional)' : '(N/A)'}
                    </label>
                    <input
                      type="text"
                      disabled={isGeneral}
                      placeholder={!isGeneral ? '33AAAAA0000A1Z5' : 'Not required'}
                      value={gstin}
                      onChange={(e) => setGstin(e.target.value.toUpperCase())}
                      className="w-full px-3 py-2.5 bg-[#FFFCFB] border border-[#E8EDF2] rounded-xl text-xs text-[#202820] focus:outline-none focus:border-[#173F2B] uppercase disabled:bg-slate-50 disabled:text-slate-400"
                    />
                  </div>
                )}
              </div>

              {/* =================== COMMERCIAL / PRIVATE LABEL / HAMPER REQUIREMENTS =================== */}
              {!isGeneral ? (
                <div className="space-y-4 pt-2 border-t border-[#E8EDF2]">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold text-[#202820] flex items-center gap-1.5">
                        <Package className="w-3.5 h-3.5 text-[#173F2B]" />
                        <span>
                          {enquiryCategory === 'PRIVATE_LABEL'
                            ? 'Requested Formulations or Jar Packaging Series *'
                            : enquiryCategory === 'GIFT_HAMPER'
                            ? 'Requested Hamper Curations or Box Styles *'
                            : 'Requested Products & Quantity *'}
                        </span>
                      </span>
                      <p className="text-[11px] text-[#64748B]">
                        Select from catalog or enter custom harvest/packaging specification.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleAddItem}
                      className="text-xs font-bold text-[#173F2B] hover:text-[#D02E00] flex items-center gap-1 shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Item</span>
                    </button>
                  </div>

                  <div className="space-y-3">
                    {items.map((item, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 bg-[#FFFCFB] rounded-2xl border border-[#E8EDF2] space-y-2.5"
                      >
                        <div className="grid grid-cols-12 gap-2 items-center">
                          {/* Products Dropdown Selector */}
                          <div className="col-span-12 sm:col-span-6">
                            <select
                              required
                              value={item.isCustom ? 'CUSTOM' : item.productId}
                              onChange={(e) => handleProductSelect(idx, e.target.value)}
                              className="w-full px-3 py-2 bg-white border border-[#E8EDF2] rounded-lg text-xs font-semibold text-[#202820] focus:outline-none focus:border-[#173F2B]"
                            >
                              <option value="" disabled>
                                -- Select from Catalog or Packaging * --
                              </option>
                              {catalogList.map((p) => (
                                <option key={p._id} value={p._id}>
                                  {formatProductDisplayName(p.name)} {p.category ? `(${p.category})` : ''}
                                </option>
                              ))}
                              <option value="CUSTOM">
                                + Custom Variety / Jar Specification (Type below)
                              </option>
                            </select>
                          </div>

                          {/* Quantity & Unit */}
                          <div className="col-span-7 sm:col-span-3 flex items-center gap-1.5">
                            <input
                              type="number"
                              required
                              min={1}
                              placeholder="Qty"
                              value={item.quantity}
                              onChange={(e) =>
                                handleItemFieldChange(idx, 'quantity', e.target.value)
                              }
                              className="w-full px-2.5 py-2 bg-white border border-[#E8EDF2] rounded-lg text-xs text-[#202820] focus:outline-none focus:border-[#173F2B]"
                            />
                            <select
                              value={item.unit}
                              onChange={(e) =>
                                handleItemFieldChange(idx, 'unit', e.target.value)
                              }
                              className="px-2 py-2 bg-white border border-[#E8EDF2] rounded-lg text-xs font-bold text-[#202820] focus:outline-none"
                            >
                              <option value="KG">KG</option>
                              <option value="LITRE">LTR</option>
                              <option value="CASES">CASES</option>
                              <option value="PIECES">PIECES</option>
                            </select>
                          </div>

                          {/* Target Price */}
                          <div className="col-span-4 sm:col-span-2">
                            <input
                              type="number"
                              placeholder="Target ₹"
                              value={item.targetPrice}
                              onChange={(e) =>
                                handleItemFieldChange(idx, 'targetPrice', e.target.value)
                              }
                              className="w-full px-2 py-2 bg-white border border-[#E8EDF2] rounded-lg text-xs text-[#202820] focus:outline-none focus:border-[#173F2B]"
                            />
                          </div>

                          {/* Remove button */}
                          <div className="col-span-1 flex justify-center">
                            {items.length > 1 && (
                              <button
                                type="button"
                                onClick={() => handleRemoveItem(idx)}
                                className="text-slate-400 hover:text-rose-600 transition-colors p-1"
                                title="Remove item"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Custom product name field if user selected CUSTOM */}
                        {item.isCustom && (
                          <div>
                            <input
                              type="text"
                              required
                              placeholder={
                                enquiryCategory === 'PRIVATE_LABEL'
                                  ? 'e.g. Hexa Jar Series 250ml with custom gold lid & front branding'
                                  : enquiryCategory === 'GIFT_HAMPER'
                                  ? 'e.g. Handcrafted Pine-Wood Chest with laser engraved wedding monogram'
                                  : 'Enter custom product name or botanical specifications *'
                              }
                              value={item.productName}
                              onChange={(e) =>
                                handleItemFieldChange(idx, 'productName', e.target.value)
                              }
                              className="w-full px-3 py-2 bg-white border border-amber-300 rounded-lg text-xs text-[#202820] focus:outline-none focus:border-[#173F2B]"
                            />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Supply Cycle Type */}
                  <div className="space-y-1.5 pt-1">
                    <label className="block text-xs font-semibold text-[#202820]">
                      Order Type / Engagement Model
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { id: 'ONE_TIME', label: 'One-Time Order' },
                        { id: 'MONTHLY_RECURRING', label: 'Monthly Recurring' },
                        { id: 'CONTRACT_FARMING', label: 'Contract Farming' },
                      ].map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setOrderType(t.id as any)}
                          className={`py-2 px-2 text-xs font-bold rounded-xl border text-center transition-all ${
                            orderType === t.id
                              ? 'bg-[#173F2B] text-white border-[#202820] shadow-xs'
                              : 'bg-[#FFFCFB] text-[#64748B] border-[#E8EDF2] hover:border-slate-300'
                          }`}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Additional Notes */}
                  <div>
                    <label className="block text-xs font-semibold text-[#202820] mb-1">
                      {enquiryCategory === 'PRIVATE_LABEL'
                        ? 'Packaging, Labeling & Delivery Specifications'
                        : enquiryCategory === 'GIFT_HAMPER'
                        ? 'Event Date, Delivery Venue & Engraving Requirements'
                        : 'Bulk Packaging / Quality Specifications'}
                    </label>
                    <textarea
                      rows={2}
                      placeholder={
                        enquiryCategory === 'PRIVATE_LABEL'
                          ? 'e.g. Need 500 jars with customer-supplied label artwork, batch expiry printing, and safe tamper-evident shrink sleeve.'
                          : enquiryCategory === 'GIFT_HAMPER'
                          ? 'e.g. Event on Nov 15th at Chennai. Require custom brass latch pine-wood boxes with couple initials laser engraved.'
                          : 'e.g. 50kg food-grade steel drums, COA pesticide residue lab report required, dispatched via V-Trans.'
                      }
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full px-3 py-2 bg-[#FFFCFB] border border-[#E8EDF2] rounded-xl text-xs text-[#202820] focus:outline-none focus:border-[#173F2B]"
                    />
                  </div>
                </div>
              ) : (
                /* =================== GENERAL MODE: PRODUCT + SELECTED VARIANT + CONTACT DETAILS =================== */
                (() => {
                  const selectedProdObj = generalSelectedProductId
                    ? catalogList.find((p) => String(p._id) === String(generalSelectedProductId))
                    : null;
                  const selectedVariants = Array.isArray((selectedProdObj as any)?.variants)
                    ? (selectedProdObj as any).variants
                    : [];
                  const activeVarObj = selectedVariants.find(
                    (v: any) => v.name === generalSelectedVariant
                  );
                  const isZeroPriceItem = selectedProdObj
                    ? isEnquiryOnlyProduct(selectedProdObj as any, activeVarObj)
                    : false;

                  return (
                    <div className="space-y-4 pt-2 border-t border-[#E8EDF2]">
                      {/* Loaded Product & Variant Preview Card */}
                      {(selectedProdObj || quoteModalInitialProduct) && (
                        <div className="p-4 rounded-2xl bg-[#F7F4EB]/70 border border-[#E4E7E1] space-y-3">
                          <div className="flex items-start gap-3">
                            {(selectedProdObj as any)?.image ? (
                              <img
                                src={(selectedProdObj as any).image}
                                alt={formatProductDisplayName(
                                  selectedProdObj?.name || quoteModalInitialProduct || ''
                                )}
                                className="w-16 h-16 rounded-xl object-contain bg-white border border-[#E4E7E1] p-1 shrink-0"
                              />
                            ) : (
                              <div className="w-16 h-16 rounded-xl bg-white border border-[#E4E7E1] flex items-center justify-center shrink-0">
                                <Package className="w-6 h-6 text-[#173F2B]" />
                              </div>
                            )}
                            <div className="flex-1 min-w-0 space-y-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-[#A97843]">
                                  {(selectedProdObj as any)?.category || 'Product Enquiry'}
                                </span>
                                {isZeroPriceItem && (
                                  <span className="px-2 py-0.5 rounded-full bg-[#173F2B] text-white text-[10px] font-bold">
                                    Price on Enquiry
                                  </span>
                                )}
                              </div>
                              <h4 className="font-heading font-bold text-sm text-[#202820] leading-snug">
                                {formatProductDisplayName(
                                  selectedProdObj?.name || quoteModalInitialProduct || ''
                                )}
                              </h4>
                              {(selectedProdObj as any)?.description && (
                                <p className="text-[11px] text-[#6B756B] line-clamp-2 leading-relaxed">
                                  {(selectedProdObj as any).description}
                                </p>
                              )}
                            </div>
                          </div>

                          {/* Variant Selector + Quantity */}
                          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-2 border-t border-[#E4E7E1]">
                            {selectedVariants.length > 0 ? (
                              <div className="sm:col-span-8 space-y-1.5">
                                <label className="block text-[11px] font-semibold text-[#202820]">
                                  Selected Variant / Pack Size
                                </label>
                                <div className="flex flex-wrap gap-1.5">
                                  {selectedVariants.map((v: any, idx: number) => {
                                    const isSelected = generalSelectedVariant === v.name;
                                    return (
                                      <button
                                        key={v._id || v.name || idx}
                                        type="button"
                                        onClick={() => setGeneralSelectedVariant(v.name)}
                                        className={`px-3 py-1 rounded-lg text-[11px] font-bold border transition-colors ${
                                          isSelected
                                            ? 'bg-[#173F2B] text-white border-[#173F2B]'
                                            : 'bg-white text-[#202820] border-[#E4E7E1] hover:border-[#173F2B]/50'
                                        }`}
                                      >
                                        {formatVariantLabel(v.name)}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            ) : (
                              <div className="sm:col-span-8 flex items-center text-[11px] text-[#6B756B]">
                                Standard product pack selected
                              </div>
                            )}

                            <div className="sm:col-span-4 space-y-1">
                              <label className="block text-[11px] font-semibold text-[#202820]">
                                Quantity (Units)
                              </label>
                              <input
                                type="number"
                                min={1}
                                value={generalQuantity}
                                onChange={(e) => setGeneralQuantity(e.target.value)}
                                className="w-full px-3 py-1.5 bg-white border border-[#E4E7E1] rounded-lg text-xs font-semibold text-[#202820] focus:outline-none focus:border-[#173F2B]"
                              />
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Product Selector Dropdown */}
                      <div>
                        <label className="block text-xs font-semibold text-[#202820] mb-1">
                          Interested Product {selectedProdObj || quoteModalInitialProduct ? '' : '(Optional)'}
                        </label>
                        <select
                          value={generalSelectedProductId}
                          onChange={(e) => {
                            const nextId = e.target.value;
                            setGeneralSelectedProductId(nextId);
                            const nextProd: any = catalogList.find((p) => String(p._id) === String(nextId));
                            const nextVars = Array.isArray(nextProd?.variants) ? nextProd.variants : [];
                            setGeneralSelectedVariant(nextVars[0]?.name || '');
                          }}
                          className="w-full px-3 py-2.5 bg-[#FFFCFB] border border-[#E8EDF2] rounded-xl text-xs text-[#202820] focus:outline-none focus:border-[#173F2B]"
                        >
                          <option value="">
                            -- None / General Inquiry or Question --
                          </option>
                          {catalogList.map((p) => (
                            <option key={p._id} value={p._id}>
                              {formatProductDisplayName(p.name)} {p.category ? `(${p.category})` : ''}
                            </option>
                          ))}
                        </select>
                        <span className="text-[11px] text-[#64748B] block mt-1">
                          Product details and selected variant will be saved under Admin Enquiries → General Enquiry.
                        </span>
                      </div>

                      {/* Enquiry Notes */}
                      <div>
                        <label className="block text-xs font-semibold text-[#202820] mb-1">
                          Your Enquiry / Message {selectedProdObj || quoteModalInitialProduct ? '(Optional)' : '*'}
                        </label>
                        <textarea
                          rows={3}
                          required={!selectedProdObj && !quoteModalInitialProduct}
                          placeholder={
                            selectedProdObj || quoteModalInitialProduct
                              ? `Ask about pricing, delivery, COA, or bulk availability for ${formatProductDisplayName(
                                  selectedProdObj?.name || quoteModalInitialProduct || ''
                                )}...`
                              : 'How can we assist you? Tell us about your query, requirement, retail availability, or questions...'
                          }
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          className="w-full px-3 py-2.5 bg-[#FFFCFB] border border-[#E8EDF2] rounded-xl text-xs text-[#202820] focus:outline-none focus:border-[#173F2B]"
                        />
                      </div>
                    </div>
                  );
                })()
              )}

              {/* Submit Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className={`w-full py-3.5 rounded-full text-white font-semibold text-xs sm:text-sm shadow-md transition-colors flex items-center justify-center gap-2 ${
                    enquiryCategory === 'PRIVATE_LABEL'
                      ? 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-600/25'
                      : enquiryCategory === 'GIFT_HAMPER'
                      ? 'bg-[#173F2B] hover:bg-[#D02E00] shadow-[#173F2B]/25'
                      : enquiryCategory === 'WHOLESALE'
                      ? 'bg-[#202820] hover:bg-[#0E273E] shadow-[#202820]/25'
                      : 'bg-[#10B981] hover:bg-[#059669] shadow-[#10B981]/25'
                  }`}
                >
                  {enquiryCategory === 'PRIVATE_LABEL' ? (
                    <Tag className="w-4 h-4" />
                  ) : enquiryCategory === 'GIFT_HAMPER' ? (
                    <Gift className="w-4 h-4" />
                  ) : enquiryCategory === 'WHOLESALE' ? (
                    <Briefcase className="w-4 h-4" />
                  ) : (
                    <MessageCircle className="w-4 h-4" />
                  )}
                  <span>{currentCopy.submitLabel}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
