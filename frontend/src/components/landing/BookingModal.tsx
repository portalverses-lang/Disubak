'use client';

import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import BookingForm from './BookingForm';
import DisubakLogo from '@/components/brand/DisubakLogo';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function BookingModal({ isOpen, onClose }: BookingModalProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-4 sm:p-6 bg-slate-900/45 backdrop-blur-sm overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-booking-title"
    >
      <div className="relative w-full max-w-2xl rounded-3xl bg-white border border-emerald-200 p-6 sm:p-8 shadow-2xl my-auto max-h-[92vh] overflow-y-auto">
        {/* Header Modal */}
        <div className="flex items-start justify-between gap-4 mb-6 pb-4 border-b border-emerald-100">
          <div className="flex items-center gap-3.5">
            <DisubakLogo size="sm" showText={false} />
            <div>
              <h2 id="modal-booking-title" className="text-xl sm:text-2xl font-extrabold text-slate-900">
                Formulir Pesan Sekarang
              </h2>
              <p className="text-xs sm:text-sm text-slate-500">
                Isi detail lahan &amp; ambil titik GPS lokasi Anda untuk penjadwalan drone DiSubak
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Modal"
            className="p-2 rounded-xl bg-slate-100 hover:bg-emerald-50 text-slate-500 hover:text-emerald-700 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Pemesanan Modular */}
        <BookingForm isModal />
      </div>
    </div>
  );
}
