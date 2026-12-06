import React, { useState, useMemo } from 'react';
import { createRoot } from 'react-dom/client';
import { API_CATEGORIES, API_ENDPOINTS, ApiCategoryKey } from './data/apiEndpoints';
import { ApiDocsHeader } from './components/api-docs/ApiDocsHeader';
import { ApiDocsHero } from './components/api-docs/ApiDocsHero';
import { EndpointCard } from './components/api-docs/EndpointCard';
import { StatusReference } from './components/api-docs/StatusReference';

interface ServerMeta {
  baseUrl?: string;
  appUrl?: string;
  apiVersion?: string;
  sampleReportId?: string;
  totalReports?: number;
  totalTeams?: number;
}

function getApiDocsServerMeta(): ServerMeta {
  try {
    const el = document.getElementById('api-docs-server-data');
    if (el && el.textContent) {
      return JSON.parse(el.textContent);
    }
  } catch (e) {
    console.error('Error parsing api-docs server meta:', e);
  }
  return {};
}

export default function ApiDocsApp() {
  const meta = getApiDocsServerMeta();
  const baseUrl = meta.baseUrl || `${window.location.origin}/api`;
  const apiVersion = meta.apiVersion || '1.1.0';

  const [activeCategory, setActiveCategory] = useState<ApiCategoryKey>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({
    'reports-index': true,
  });
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const filteredEndpoints = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return API_ENDPOINTS.filter((ep) => {
      const matchCategory = activeCategory === 'all' || ep.category === activeCategory;
      if (!matchCategory) return false;
      if (!q) return true;
      return (
        ep.path.toLowerCase().includes(q) ||
        ep.title.toLowerCase().includes(q) ||
        ep.summary.toLowerCase().includes(q) ||
        ep.method.toLowerCase().includes(q) ||
        (ep.badges || []).some((b) => b.toLowerCase().includes(q))
      );
    });
  }, [activeCategory, searchQuery]);

  const countByCategory = useMemo(() => {
    const map: Record<string, number> = { all: API_ENDPOINTS.length };
    API_ENDPOINTS.forEach((ep) => {
      map[ep.category] = (map[ep.category] || 0) + 1;
    });
    return map;
  }, []);

  const toggleEndpoint = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const jumpToEndpoint = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: true }));
    setTimeout(() => {
      const el = document.getElementById(`ep-${id}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 60);
  };

  const expandAllFiltered = () => {
    const next: Record<string, boolean> = { ...expandedIds };
    filteredEndpoints.forEach((ep) => {
      next[ep.id] = true;
    });
    setExpandedIds(next);
  };

  const collapseAll = () => {
    setExpandedIds({});
  };

  const scrollToExplorer = () => {
    const el = document.getElementById('eksplorer-api');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-800 flex flex-col font-body selection:bg-emerald-100 selection:text-emerald-900">
      {/* Toast Notification (Identik dengan Landing Page) */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-[80] bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 border border-slate-700 animate-in fade-in slide-in-from-bottom-4 duration-300">
          <span className="material-symbols-outlined text-emerald-400 text-[20px]">
            check_circle
          </span>
          <span className="text-sm font-medium">{toastMessage}</span>
        </div>
      )}

      {/* Navbar */}
      <ApiDocsHeader apiVersion={apiVersion} />

      <main className="flex-1">
        {/* Hero */}
        <ApiDocsHero
          baseUrl={baseUrl}
          apiVersion={apiVersion}
          totalEndpoints={API_ENDPOINTS.length}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onExploreClick={scrollToExplorer}
          onCopyBaseUrl={() => {
            navigator.clipboard.writeText(baseUrl);
            showToast(`Base URL ${baseUrl} berhasil disalin.`);
          }}
        />

        {/* Category Filter Grid (Gaya identik dengan CategoryDispatch.tsx) */}
        <section id="kategori-endpoint" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-14 w-full">
          <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
            <span className="text-xs font-bold text-emerald-700 tracking-widest uppercase">
              MODUL &amp; SUMBER DAYA API
            </span>
            <h2 className="font-headline text-2xl sm:text-3xl lg:text-4xl text-slate-900 font-bold">
              Pilih Kategori Endpoint Layanan
            </h2>
            <p className="text-sm sm:text-base text-slate-600">
              Filter daftar endpoint REST API Desa Kepunduhan berdasarkan kelompok domain layanan di bawah ini.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {API_CATEGORIES.map((cat) => {
              const isActive = activeCategory === cat.key;
              return (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => {
                    setActiveCategory(cat.key);
                    scrollToExplorer();
                  }}
                  className={`group flex flex-col items-center text-center p-5 rounded-2xl transition-all cursor-pointer border focus:outline-none ${
                    isActive
                      ? 'bg-emerald-50/70 border-emerald-600 shadow-md -translate-y-0.5'
                      : 'bg-white border-slate-200 hover:border-emerald-600 hover:shadow-md hover:-translate-y-1'
                  }`}
                >
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors mb-3 shadow-2xs ${
                      isActive
                        ? 'bg-emerald-700 text-white'
                        : 'bg-emerald-50 text-emerald-700 group-hover:bg-emerald-700 group-hover:text-white'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[26px]">{cat.icon}</span>
                  </div>
                  <h3 className="font-headline text-sm font-bold text-slate-900 mb-1 leading-snug group-hover:text-emerald-800 transition-colors">
                    {cat.label}
                  </h3>
                  <span className="text-[11px] font-bold text-emerald-700 mb-1">
                    {countByCategory[cat.key] ?? 0} Endpoint
                  </span>
                  <p className="text-[11px] text-slate-500 leading-snug line-clamp-2">{cat.desc}</p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Interactive Explorer 2-Column Layout */}
        <section id="eksplorer-api" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 w-full">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <div>
              <span className="text-xs font-bold text-emerald-700 tracking-widest uppercase">
                REFERENSI &amp; SIMULASI LANGSUNG
              </span>
              <h2 className="font-headline text-2xl sm:text-3xl text-slate-900 font-bold">
                Daftar Endpoint ({filteredEndpoints.length})
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={expandAllFiltered}
                className="px-3.5 py-2 rounded-xl text-xs font-bold bg-white border border-slate-200 text-slate-700 hover:border-emerald-300 hover:text-emerald-800 transition-colors cursor-pointer"
              >
                Buka Semua
              </button>
              <button
                type="button"
                onClick={collapseAll}
                className="px-3.5 py-2 rounded-xl text-xs font-bold bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                Tutup Semua
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Sticky Left Sidebar */}
            <aside className="hidden lg:block lg:col-span-4 sticky top-24 bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs max-h-[calc(100vh-7.5rem)] overflow-y-auto">
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
                <span className="font-headline text-sm font-bold text-slate-900">
                  Navigasi Cepat
                </span>
                <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                  {filteredEndpoints.length} item
                </span>
              </div>

              <div className="space-y-1">
                {filteredEndpoints.map((ep) => {
                  const methodBadge =
                    ep.method === 'GET'
                      ? 'bg-emerald-100 text-emerald-800'
                      : ep.method === 'POST'
                      ? 'bg-sky-100 text-sky-800'
                      : ep.method === 'PATCH'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-rose-100 text-rose-800';

                  return (
                    <button
                      key={ep.id}
                      type="button"
                      onClick={() => jumpToEndpoint(ep.id)}
                      className={`w-full text-left px-2.5 py-2 rounded-xl flex items-center gap-2 text-xs transition-colors cursor-pointer ${
                        expandedIds[ep.id]
                          ? 'bg-emerald-50 text-emerald-900 font-semibold'
                          : 'hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <span
                        className={`w-12 text-center py-0.5 rounded-md text-[10px] font-mono font-bold shrink-0 ${methodBadge}`}
                      >
                        {ep.method}
                      </span>
                      <span className="truncate font-mono text-[11px]">{ep.path}</span>
                    </button>
                  );
                })}
              </div>
            </aside>

            {/* Right Endpoint Cards Stack */}
            <div className="lg:col-span-8 space-y-4">
              {filteredEndpoints.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
                  <span className="material-symbols-outlined text-[40px] text-slate-400">
                    search_off
                  </span>
                  <h3 className="font-headline text-lg font-bold text-slate-900">
                    Endpoint Tidak Ditemukan
                  </h3>
                  <p className="text-sm text-slate-500">
                    Tidak ada endpoint yang cocok dengan kata kunci &ldquo;{searchQuery}&rdquo;.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setActiveCategory('all');
                    }}
                    className="px-4 py-2 rounded-xl bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                  >
                    Tampilkan Semua Endpoint
                  </button>
                </div>
              ) : (
                filteredEndpoints.map((ep) => (
                  <EndpointCard
                    key={ep.id}
                    endpoint={ep}
                    baseUrl={baseUrl}
                    isExpanded={!!expandedIds[ep.id]}
                    onToggle={() => toggleEndpoint(ep.id)}
                    onNotify={showToast}
                  />
                ))
              )}
            </div>
          </div>
        </section>

        {/* HTTP Status & Auth Reference */}
        <StatusReference onNotify={showToast} />

        {/* Developer Resources Banner (Gaya EmergencyBanner.tsx) */}
        <section id="unduhan" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14 w-full">
          <div className="bg-gradient-to-br from-emerald-800 via-emerald-900 to-slate-900 rounded-3xl p-6 sm:p-10 text-white shadow-lg border border-emerald-700/50 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-200 text-xs font-bold uppercase tracking-wider">
                <span className="material-symbols-outlined text-[15px]">inventory_2</span>
                <span>Artefak &amp; Kontrak Pengembang</span>
              </span>
              <h2 className="font-headline text-2xl sm:text-3xl font-extrabold">
                Siap Diimpor ke Postman atau Dibaca Mesin OpenAPI
              </h2>
              <p className="text-sm text-emerald-100/85 leading-relaxed">
                Unduh berkas Postman Collection lengkap untuk skenario demo atau akses spesifikasi OpenAPI 3.1.0 resmi dari server produksi Desa Kepunduhan.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row flex-wrap gap-3 shrink-0">
              <a
                href="/desakepunduhan_api.postman_collection.json"
                download
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white text-emerald-900 hover:bg-emerald-50 font-bold text-xs sm:text-sm shadow-sm transition-all"
              >
                <span className="material-symbols-outlined text-[19px]">download</span>
                <span>Postman Collection (.json)</span>
              </a>
              <a
                href="/docs/api.json"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white border border-emerald-500/50 font-bold text-xs sm:text-sm transition-all"
              >
                <span className="material-symbols-outlined text-[19px]">data_object</span>
                <span>OpenAPI Spec (.json)</span>
              </a>
              <a
                href="/docs/api"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-emerald-200 border border-slate-700 font-bold text-xs sm:text-sm transition-all"
              >
                <span className="material-symbols-outlined text-[19px]">open_in_new</span>
                <span>Scramble Stoplight UI</span>
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* Footer (Identik dengan Footer.tsx Landing Page) */}
      <footer className="w-full bg-slate-900 text-slate-300 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-10">
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[22px]">account_balance</span>
                </div>
                <div>
                  <span className="font-headline text-base text-white font-bold tracking-tight block">
                    Desa Kepunduhan API
                  </span>
                  <span className="text-[11px] text-emerald-400 block -mt-0.5">
                    Kec. Kramat, Kab. Tegal 52181
                  </span>
                </div>
              </div>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                Layanan Web Service terpadu berbasis Laravel 11 &amp; kontrak OpenAPI 3.1.0 untuk transparansi pengaduan fasilitas umum Desa Kepunduhan.
              </p>
            </div>

            <div className="space-y-3">
              <h3 className="font-headline text-sm sm:text-base text-white font-bold tracking-tight">
                Navigasi Portal
              </h3>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-400">
                <li>
                  <a href="/" className="hover:text-emerald-400 transition-colors">
                    Portal Pengaduan Warga (Landing Page)
                  </a>
                </li>
                <li>
                  <a href="/admin" className="hover:text-emerald-400 transition-colors">
                    Dasbor Operasional Admin Desa
                  </a>
                </li>
                <li>
                  <a href="/docs/api" className="hover:text-emerald-400 transition-colors">
                    Scramble Auto-Generated Docs
                  </a>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="font-headline text-sm sm:text-base text-white font-bold tracking-tight">
                Status Layanan API
              </h3>
              <p className="text-xs sm:text-sm font-semibold text-emerald-400">
                Versi Kontrak: v{apiVersion} (OpenAPI 3.1.0)
              </p>
              <div className="pt-1">
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/70 border border-emerald-800/80 text-emerald-400 text-xs font-medium">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  REST API Aktif &amp; Terverifikasi
                </span>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left text-xs text-slate-500">
            <p>© 2026 Pemerintah Desa Kepunduhan, Kec. Kramat, Kab. Tegal. Dokumentasi Web Service Kelompok 6.</p>
            <div className="flex items-center gap-4 text-slate-400">
              <a href="/" className="hover:text-emerald-400 transition-colors">
                Beranda
              </a>
              <span className="text-slate-700">&bull;</span>
              <a href="/docs/api" className="hover:text-emerald-400 transition-colors">
                Scramble UI
              </a>
              <span className="text-slate-700">&bull;</span>
              <a href="/desakepunduhan_api.postman_collection.json" download className="hover:text-emerald-400 transition-colors">
                Postman JSON
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

const container = document.getElementById('root');
if (container) {
  const root = createRoot(container);
  root.render(<ApiDocsApp />);
}
