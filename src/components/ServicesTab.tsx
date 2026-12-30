"use client";

import React, { useState, useMemo, useRef, useEffect } from "react";
import { ShieldCheck, ArrowUpDown, Wrench, Phone, MessageCircle, Copy, Check } from "lucide-react";
import { societyConfig, ServiceContact } from "@/config/society";

function formatPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "").slice(-10);
  if (digits.length === 10) {
    return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
  }
  return phone;
}

function getCategoryIcon(category: string) {
  const key = category.toLowerCase();
  if (key.includes("security")) {
    return <ShieldCheck className="w-4 h-4 text-teal-600" />;
  }
  if (key.includes("lift") || key.includes("elevator")) {
    return <ArrowUpDown className="w-4 h-4 text-amber-600" />;
  }
  return <Wrench className="w-4 h-4 text-slate-500" />;
}

export function ServicesTab() {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const groupedServices = useMemo(() => {
    const groups = new Map<string, ServiceContact[]>();
    societyConfig.services.forEach((item) => {
      const list = groups.get(item.category) || [];
      list.push(item);
      groups.set(item.category, list);
    });
    return Array.from(groups.entries());
  }, []);

  const handleCopy = (id: string, phone: string) => {
    const clean = phone.replace(/\D/g, "").slice(-10);
    navigator.clipboard?.writeText(clean).then(() => {
      setCopiedId(id);
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = setTimeout(() => {
        setCopiedId(null);
      }, 1800);
    }).catch(() => {
      // Clipboard API may be unavailable in some contexts
    });
  };

  if (groupedServices.length === 0) {
    return (
      <div className="text-center py-12 bg-white rounded-xl border border-slate-200 p-6 space-y-1.5">
        <p className="text-sm font-semibold text-slate-700">No service contacts added yet</p>
        <p className="text-xs text-slate-400">Society service numbers will appear here.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {groupedServices.map(([category, contacts]) => (
        <section key={category} className="space-y-2">
          <div className="flex items-center gap-1.5 px-0.5">
            {getCategoryIcon(category)}
            <h2 className="text-xs font-bold uppercase tracking-wide text-slate-600">
              {category}
            </h2>
            <span className="text-[11px] font-medium text-slate-400">
              ({contacts.length})
            </span>
          </div>

          <div className="space-y-2">
            {contacts.map((contact) => {
              const clean = contact.phone.replace(/\D/g, "").slice(-10);
              const formatted = formatPhone(contact.phone);
              const waUrl = `https://wa.me/91${clean}?text=${encodeURIComponent(
                `Hello ${contact.name}, contacting you from ${societyConfig.name}.`
              )}`;
              const isCopied = copiedId === contact.id;

              return (
                <div
                  key={contact.id}
                  className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-xs space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h3 className="font-semibold text-slate-900 text-sm tracking-tight leading-snug">
                        {contact.name}
                      </h3>
                      <p className="text-xs text-slate-500 font-mono mt-0.5">
                        {formatted}
                      </p>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md border bg-slate-50 text-slate-600 border-slate-200 shrink-0">
                      {contact.category}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5">
                    <a
                      href={`tel:+91${clean}`}
                      className="flex items-center justify-center gap-1.5 py-2 px-2 bg-teal-700 hover:bg-teal-800 text-white rounded-lg font-semibold text-xs transition active:scale-95 shadow-xs"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span>Call</span>
                    </a>

                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-1.5 py-2 px-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold text-xs transition active:scale-95 shadow-xs"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </a>

                    <button
                      type="button"
                      onClick={() => handleCopy(contact.id, contact.phone)}
                      className="flex items-center justify-center gap-1.5 py-2 px-2 bg-white text-slate-700 border border-slate-200 hover:bg-slate-100 rounded-lg font-medium text-xs transition active:scale-95"
                      title="Copy phone number"
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          <span className="text-emerald-700">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-slate-500" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
