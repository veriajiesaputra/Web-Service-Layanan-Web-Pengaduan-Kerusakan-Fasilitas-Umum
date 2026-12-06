import React, { useState } from 'react';

interface ApiDocsHeaderProps {
  apiVersion: string;
}

export const ApiDocsHeader: React.FC<ApiDocsHeaderProps> = ({ apiVersion }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const scrollToSection = (sectionId: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header className="sticky top-0 w-full z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-2xs">
      {/* Top Announcement Bar (Identik dengan Landing Page) */}
      <div className="bg-emerald-50 text-emerald-900 border-b border-emerald-100/80 px-4 py-1.5 text-xs select-none">
        <div className="flex items-center justify-center gap-2 max-w-7xl mx-auto truncate">
          <span className="material-symbols-outlined text-[16px] text-emerald-700 shrink-0">api</span>
          <span className="truncate font-medium">
            Web Service REST API v{apiVersion} &bull; Kontrak OpenAPI 3.1.0 &bull; 32 Feature Tests Lulus (116 Assertions)
          </span>
          <a
            href="/docs/api"
            target="_blank"
            rel="noreferrer"
            className="text-[11px] font-bold text-emerald-700 shrink-0 hover:underline hidden sm:inline"
          >
            Buka Scramble UI &rarr;
          </a>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="h-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        {/* Brand / Logo */}
        <a href="/" className="flex items-center gap-3 shrink-0 group">
          <div className="w-10 h-10 rounded-xl bg-emerald-700 flex items-center justify-center text-white shadow-xs group-hover:scale-105 transition-transform">
            <span className="material-symbols-outlined text-[22px]">account_balance</span>
          </div>
          <div className="flex flex-col">
            <span className="font-headline text-lg font-bold text-slate-900 tracking-tight leading-tight group-hover:text-emerald-700 transition-colors">
              Desa Kepunduhan
            </span>
            <span className="text-[11px] text-emerald-700 font-semibold leading-none mt-0.5">
              Dokumentasi REST API v{apiVersion}
            </span>
          </div>
        </a>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-1.5">
          <button
            onClick={() => scrollToSection('ringkasan')}
            className="px-3.5 py-2 text-sm font-semibold rounded-xl text-emerald-800 bg-emerald-50 shadow-2xs transition-all cursor-pointer"
          >
            Ringkasan
          </button>
          <button
            onClick={() => scrollToSection('kategori-endpoint')}
            className="px-3.5 py-2 text-sm font-semibold rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100/80 transition-all cursor-pointer"
          >
            Kategori
          </button>
          <button
            onClick={() => scrollToSection('eksplorer-api')}
            className="px-3.5 py-2 text-sm font-semibold rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100/80 transition-all cursor-pointer"
          >
            Endpoint &amp; Try It
          </button>
          <button
            onClick={() => scrollToSection('kode-status')}
            className="px-3.5 py-2 text-sm font-semibold rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100/80 transition-all cursor-pointer"
          >
            Kode Status
          </button>
          <button
            onClick={() => scrollToSection('unduhan')}
            className="px-3.5 py-2 text-sm font-semibold rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100/80 transition-all cursor-pointer"
          >
            Unduhan
          </button>
        </nav>

        {/* Right Action Buttons */}
        <div className="flex items-center gap-2 shrink-0">
          <a
            href="/"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:text-emerald-800 border border-slate-200 hover:border-emerald-200 hover:bg-emerald-50/50 transition-all"
            title="Kembali ke Portal Warga"
          >
            <span className="material-symbols-outlined text-[16px] text-emerald-700">home</span>
            <span>Beranda</span>
          </a>

          <a
            href="/admin"
            className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:text-slate-900 border border-slate-200 hover:bg-slate-50 transition-all"
            title="Masuk ke Panel Dasbor Admin Desa"
          >
            <span className="material-symbols-outlined text-[16px] text-slate-500">admin_panel_settings</span>
            <span>Panel Admin</span>
          </a>

          <a
            href="/desakepunduhan_api.postman_collection.json"
            download
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white shadow-xs transition-all"
            title="Unduh Postman Collection v2.1"
          >
            <span className="material-symbols-outlined text-[16px]">download</span>
            <span className="hidden sm:inline">Unduh Postman</span>
            <span className="sm:hidden">Postman</span>
          </a>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
            title="Menu Navigasi"
          >
            <span className="material-symbols-outlined text-[24px]">
              {mobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1.5 shadow-lg">
          <button
            onClick={() => scrollToSection('ringkasan')}
            className="w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-800 hover:bg-slate-50 flex items-center justify-between"
          >
            <span>Ringkasan &amp; Pencarian</span>
            <span className="material-symbols-outlined text-[18px] text-slate-400">chevron_right</span>
          </button>
          <button
            onClick={() => scrollToSection('eksplorer-api')}
            className="w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-800 hover:bg-slate-50 flex items-center justify-between"
          >
            <span>Eksplorer Endpoint &amp; Try It</span>
            <span className="material-symbols-outlined text-[18px] text-slate-400">chevron_right</span>
          </button>
          <button
            onClick={() => scrollToSection('kode-status')}
            className="w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-800 hover:bg-slate-50 flex items-center justify-between"
          >
            <span>Standar HTTP &amp; Error</span>
            <span className="material-symbols-outlined text-[18px] text-slate-400">chevron_right</span>
          </button>
          <button
            onClick={() => scrollToSection('unduhan')}
            className="w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-800 hover:bg-slate-50 flex items-center justify-between"
          >
            <span>Unduhan Postman &amp; OpenAPI</span>
            <span className="material-symbols-outlined text-[18px] text-slate-400">chevron_right</span>
          </button>

          <div className="pt-2 border-t border-slate-100 flex gap-2">
            <a
              href="/"
              className="flex-1 py-2 text-center text-xs font-bold rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100"
            >
              Portal Warga
            </a>
            <a
              href="/docs/api"
              className="flex-1 py-2 text-center text-xs font-bold rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50"
            >
              Scramble UI
            </a>
          </div>
        </div>
      )}
    </header>
  );
};
