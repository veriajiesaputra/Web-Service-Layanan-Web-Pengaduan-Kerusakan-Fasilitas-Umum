import React, { useState } from 'react';
import { HTTP_STATUS_REFERENCE } from '../../data/apiEndpoints';

interface StatusReferenceProps {
  onNotify: (msg: string) => void;
}

export const StatusReference: React.FC<StatusReferenceProps> = ({ onNotify }) => {
  const [copiedNik, setCopiedNik] = useState(false);

  const handleCopyDemoNik = () => {
    navigator.clipboard.writeText('3328012005010001');
    setCopiedNik(true);
    onNotify('NIK akun demo warga (3328012005010001) berhasil disalin.');
    setTimeout(() => setCopiedNik(false), 2000);
  };

  const sample409 = {
    type: 'https://desa-kepunduhan.id/errors/report-conflict',
    title: 'Konflik Aturan Bisnis Pengaduan',
    status: 409,
    detail: 'Laporan #LAP-0412 sudah berstatus Proses sehingga tidak dapat didisposisi ulang.',
    instance: '/api/v1/reports/%23LAP-0412/dispatches',
  };

  const toneBadge = {
    emerald: 'bg-emerald-700 text-white',
    amber: 'bg-amber-600 text-white',
    rose: 'bg-rose-700 text-white',
    slate: 'bg-slate-700 text-white',
  };

  return (
    <section id="kode-status" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 w-full">
      <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
        <span className="text-xs font-bold text-emerald-700 tracking-widest uppercase">
          STANDAR RESPON &amp; PENANGANAN ERROR
        </span>
        <h2 className="font-headline text-2xl sm:text-3xl lg:text-4xl text-slate-900 font-bold">
          Kode Status HTTP &amp; Autentikasi
        </h2>
        <p className="text-sm sm:text-base text-slate-600">
          Seluruh endpoint menggunakan format JSON yang konsisten untuk status sukses maupun error RFC 7807 / Laravel FormRequest.
        </p>
      </div>

      {/* 6 HTTP Status Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {HTTP_STATUS_REFERENCE.map((item) => (
          <div
            key={item.code}
            className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition-all"
          >
            <div className="flex items-center gap-3 mb-2.5">
              <span
                style={{ fontFamily: "'JetBrains Mono', monospace" }}
                className={`px-3 py-1 rounded-xl text-xs font-bold ${toneBadge[item.tone]}`}
              >
                {item.code}
              </span>
              <h3 className="font-headline text-sm font-bold text-slate-900">{item.title}</h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </div>

      {/* Format Error & Demo Credentials Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Uniform Error Format */}
        <div className="bg-slate-900 rounded-2xl overflow-hidden border border-slate-800 shadow-sm">
          <div className="px-5 py-3 bg-slate-950/60 border-b border-slate-800 flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-400">
              Contoh Respon Error Seragam (HTTP 409 / RFC 7807)
            </span>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(JSON.stringify(sample409, null, 2));
                onNotify('Contoh format error JSON berhasil disalin.');
              }}
              className="text-[11px] font-semibold text-slate-300 hover:text-white cursor-pointer"
            >
              Salin JSON
            </button>
          </div>
          <pre
            style={{ fontFamily: "'JetBrains Mono', monospace" }}
            className="p-5 text-xs text-sky-200 overflow-x-auto leading-relaxed"
          >
            {JSON.stringify(sample409, null, 2)}
          </pre>
        </div>

        {/* Right: Authentication & Headers Guide */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-200">
              <span className="material-symbols-outlined text-[16px]">key</span>
              <span>Panduan Header &amp; Akun Pengujian</span>
            </div>
            <h3 className="font-headline text-xl font-bold text-slate-900">
              Header Wajib &amp; Kredensial Demo Warga
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-600">
              <li className="flex items-start gap-2">
                <span className="material-symbols-outlined text-[17px] text-emerald-700 mt-0.5">
                  check_circle
                </span>
                <span>
                  Selalu sertakan <code className="font-mono font-semibold text-slate-900">Accept: application/json</code> agar exception 404, 405, 409, dan 422 dirender sebagai JSON.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="material-symbols-outlined text-[17px] text-emerald-700 mt-0.5">
                  check_circle
                </span>
                <span>
                  Untuk simulasi peran perangkat desa pada endpoint <code className="font-mono font-semibold text-slate-900">PATCH/DELETE</code>, kirim header <code className="font-mono font-semibold text-slate-900">X-Admin-Role: admin</code>.
                </span>
              </li>
            </ul>
          </div>

          <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 block">
                Akun Demo Warga (Siti Rahmawati)
              </span>
              <div className="text-xs font-mono text-slate-800 mt-1">
                NIK: <strong>3328012005010001</strong> &bull; Password: <strong>123456</strong>
              </div>
            </div>
            <button
              type="button"
              onClick={handleCopyDemoNik}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-colors cursor-pointer shrink-0"
            >
              <span className="material-symbols-outlined text-[16px]">
                {copiedNik ? 'check' : 'content_copy'}
              </span>
              <span>{copiedNik ? 'Tersalin' : 'Salin NIK Demo'}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
