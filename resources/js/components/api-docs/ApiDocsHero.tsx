import React, { useState } from 'react';

interface ApiDocsHeroProps {
  baseUrl: string;
  apiVersion: string;
  totalEndpoints: number;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onExploreClick: () => void;
  onCopyBaseUrl: () => void;
}

export const ApiDocsHero: React.FC<ApiDocsHeroProps> = ({
  baseUrl,
  apiVersion,
  totalEndpoints,
  searchQuery,
  onSearchChange,
  onExploreClick,
  onCopyBaseUrl,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    onCopyBaseUrl();
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onExploreClick();
  };

  const stats = [
    {
      value: `${totalEndpoints}`,
      title: 'Endpoint RESTful Aktif',
      description: 'Mencakup autentikasi NIK, CRUD pengaduan, disposisi regu, dan integrasi wilayah.',
      icon: 'api',
    },
    {
      value: `v${apiVersion}`,
      title: 'Kontrak OpenAPI 3.1.0',
      description: 'Dokumentasi terstruktur dengan FormRequest validation dan Resource serialization.',
      icon: 'verified',
    },
    {
      value: '32 / 32',
      title: 'Feature Test Lulus (116 Assertions)',
      description: 'Teruji otomatis untuk status 200, 201, 204, 404, 409 Conflict, dan 422.',
      icon: 'task_alt',
    },
  ];

  return (
    <section
      id="ringkasan"
      className="relative w-full overflow-hidden bg-gradient-to-b from-slate-50 via-white to-slate-50/60 border-b border-slate-200/70"
    >
      {/* Background Scenic View - Identik dengan Hero Landing Page */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <img
          alt="Pemandangan Desa Kepunduhan"
          className="w-full h-full object-cover object-center filter saturate-85 opacity-50"
          src="/images/desa.png"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-white/92 via-white/70 to-white/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-50 via-transparent to-white/45" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 flex flex-col justify-between">
        <div className="max-w-3xl space-y-4">
          {/* Official Pill Tag */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold tracking-wide uppercase">
            <span className="material-symbols-outlined text-[16px] text-emerald-700">code</span>
            <span>Portal Pengembang &bull; OpenAPI 3.1.0 Compliant</span>
          </div>

          {/* Headline */}
          <h1 className="font-headline text-3xl sm:text-5xl lg:text-[3.1rem] text-slate-900 tracking-tight font-extrabold leading-[1.15]">
            Dokumentasi REST API Desa Kepunduhan
          </h1>

          {/* Subheading Body */}
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
            Panduan lengkap dan simulasi interaktif (Try It Live) untuk mengintegrasikan aplikasi mobile warga, dasbor admin balai desa, serta pengujian layanan pengaduan Kecamatan Kramat, Kabupaten Tegal.
          </p>

          {/* CTA & Quick Search Box */}
          <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
            <button
              onClick={onExploreClick}
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0 text-center cursor-pointer shrink-0"
            >
              <span className="material-symbols-outlined text-[20px]">bolt</span>
              <span>Eksplorasi &amp; Uji Endpoint</span>
            </button>

            <form
              onSubmit={handleSearchSubmit}
              className="flex-1 max-w-md flex items-center bg-white rounded-xl p-1 shadow-xs border border-slate-300 focus-within:border-emerald-600 focus-within:ring-2 focus-within:ring-emerald-600/20 transition-all"
            >
              <span className="material-symbols-outlined text-slate-400 pl-3 text-[20px] shrink-0">
                search
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Cari endpoint (/v1/reports, dispatches, 409)..."
                className="w-full bg-transparent px-3 py-2 text-slate-900 text-xs sm:text-sm focus:outline-none placeholder:text-slate-400"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  className="px-3 py-2 rounded-lg text-slate-500 hover:text-slate-800 font-semibold text-xs cursor-pointer"
                >
                  Reset
                </button>
              ) : (
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-emerald-700 text-slate-700 hover:text-white font-bold text-xs sm:text-sm transition-colors shrink-0 cursor-pointer"
                >
                  Cari
                </button>
              )}
            </form>
          </div>

          {/* Base URL Copy Pill */}
          <div className="pt-2">
            <div className="inline-flex flex-wrap items-center gap-2 bg-white/95 backdrop-blur-xs border border-slate-200 rounded-xl px-3.5 py-2 shadow-2xs">
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200/80">
                Base URL
              </span>
              <code
                style={{ fontFamily: "'JetBrains Mono', monospace" }}
                className="text-xs sm:text-sm font-semibold text-slate-800 select-all"
              >
                {baseUrl}
              </code>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-100 hover:bg-emerald-700 text-slate-700 hover:text-white transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[15px]">
                  {copied ? 'check' : 'content_copy'}
                </span>
                <span>{copied ? 'Tersalin' : 'Salin'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* 3 Village API Impact Counter Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-10 mt-4">
          {stats.map((stat, idx) => (
            <div
              key={idx}
              className="bg-white p-5 rounded-2xl shadow-xs hover:shadow-md transition-all border border-slate-200/80 group"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-headline text-3xl font-extrabold text-slate-900 group-hover:text-emerald-700 transition-colors">
                  {stat.value}
                </span>
                <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-700">
                  <span className="material-symbols-outlined text-[22px]">{stat.icon}</span>
                </div>
              </div>
              <h2 className="font-headline text-base text-slate-900 font-bold mb-0.5">
                {stat.title}
              </h2>
              <p className="text-xs text-slate-500 leading-normal">{stat.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
