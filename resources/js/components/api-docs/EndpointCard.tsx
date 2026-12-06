import React, { useState } from 'react';
import { ApiEndpoint, HttpMethod } from '../../data/apiEndpoints';

interface EndpointCardProps {
  endpoint: ApiEndpoint;
  baseUrl: string;
  isExpanded: boolean;
  onToggle: () => void;
  onNotify: (msg: string) => void;
}

const METHOD_STYLES: Record<HttpMethod, { badge: string; border: string; pillText: string }> = {
  GET: {
    badge: 'bg-emerald-700 text-white',
    border: 'border-emerald-200',
    pillText: 'text-emerald-800',
  },
  POST: {
    badge: 'bg-sky-700 text-white',
    border: 'border-sky-200',
    pillText: 'text-sky-800',
  },
  PATCH: {
    badge: 'bg-amber-600 text-white',
    border: 'border-amber-200',
    pillText: 'text-amber-800',
  },
  DELETE: {
    badge: 'bg-rose-700 text-white',
    border: 'border-rose-200',
    pillText: 'text-rose-800',
  },
};

export const EndpointCard: React.FC<EndpointCardProps> = ({
  endpoint,
  baseUrl,
  isExpanded,
  onToggle,
  onNotify,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'docs' | 'try'>('docs');
  const [snippetLang, setSnippetLang] = useState<'curl' | 'js' | 'php'>('curl');
  const [selectedResponseIdx, setSelectedResponseIdx] = useState(0);

  // Interactive "Try It Live" state
  const [paramValues, setParamValues] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    (endpoint.params || []).forEach((p) => {
      initial[p.name] = p.defaultValue ?? '';
    });
    return initial;
  });

  const [bodyText, setBodyText] = useState<string>(() =>
    endpoint.requestBody ? JSON.stringify(endpoint.requestBody, null, 2) : ''
  );

  const [isSending, setIsSending] = useState(false);
  const [liveResult, setLiveResult] = useState<{
    status: number;
    statusText: string;
    durationMs: number;
    url: string;
    locationHeader: string | null;
    body: string;
  } | null>(null);

  const methodStyle = METHOD_STYLES[endpoint.method];

  const buildRequestUrl = (rawValues: Record<string, string>, encodePath = true) => {
    let resolvedPath = endpoint.path;
    const queryPairs: string[] = [];

    (endpoint.params || []).forEach((p) => {
      const val = (rawValues[p.name] ?? '').trim();
      if (p.in === 'path') {
        const segment = encodePath ? encodeURIComponent(val || p.defaultValue || '') : (val || p.defaultValue || '');
        resolvedPath = resolvedPath.replace(`{${p.name}}`, segment);
      } else if (p.in === 'query' && val !== '') {
        queryPairs.push(`${encodeURIComponent(p.name)}=${encodeURIComponent(val)}`);
      }
    });

    const cleanBase = baseUrl.replace(/\/+$/, '');
    const qs = queryPairs.length > 0 ? `?${queryPairs.join('&')}` : '';
    return `${cleanBase}${resolvedPath}${qs}`;
  };

  const fullExampleUrl = buildRequestUrl(paramValues, true);

  const generateSnippet = (lang: 'curl' | 'js' | 'php') => {
    const headers = (endpoint.params || []).filter((p) => p.in === 'header' && (paramValues[p.name] || '').trim() !== '');
    const hasBody = (endpoint.method === 'POST' || endpoint.method === 'PATCH') && bodyText.trim() !== '';

    if (lang === 'curl') {
      const lines = [`curl -X ${endpoint.method} "${fullExampleUrl}" \\`, `  -H "Accept: application/json"`];
      if (hasBody) {
        lines.push(`  -H "Content-Type: application/json" \\`);
      }
      headers.forEach((h) => {
        lines.push(`  -H "${h.name}: ${paramValues[h.name]}" \\`);
      });
      if (hasBody) {
        lines.push(`  -d '${bodyText.replace(/\n/g, ' ')}'`);
      } else {
        lines[lines.length - 1] = lines[lines.length - 1].replace(/ \\$/, '');
      }
      return lines.join('\n');
    }

    if (lang === 'js') {
      const headerObj: Record<string, string> = { Accept: 'application/json' };
      if (hasBody) headerObj['Content-Type'] = 'application/json';
      headers.forEach((h) => {
        headerObj[h.name] = paramValues[h.name];
      });
      return `const response = await fetch('${fullExampleUrl}', {\n  method: '${endpoint.method}',\n  headers: ${JSON.stringify(headerObj, null, 4).replace(/\n/g, '\n  ')}${hasBody ? `,\n  body: JSON.stringify(${bodyText.replace(/\n/g, '\n  ')})` : ''}\n});\n\nconst data = await response.json();\nconsole.log(response.status, data);`;
    }

    // PHP Laravel Http Client
    const headerArrayLines = headers.map((h) => `    '${h.name}' => '${paramValues[h.name]}',`).join('\n');
    const methodLower = endpoint.method.toLowerCase();
    return `use Illuminate\\Support\\Facades\\Http;\n\n$response = Http::acceptJson()${headers.length > 0 ? `\n  ->withHeaders([\n${headerArrayLines}\n  ])` : ''}\n  ->${methodLower}('${fullExampleUrl}'${hasBody ? `, ${bodyText.replace(/\{/g, '[').replace(/\}/g, ']').replace(/": /g, "' => ").replace(/"/g, "'")}` : ''});\n\nreturn $response->json();`;
  };

  const copyText = (txt: string, label: string) => {
    navigator.clipboard.writeText(txt);
    onNotify(`${label} berhasil disalin ke clipboard.`);
  };

  const handleSendLiveRequest = async () => {
    setIsSending(true);
    const startTime = performance.now();

    const targetUrl = buildRequestUrl(paramValues, true);
    const csrfMeta = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');

    const reqHeaders: Record<string, string> = {
      Accept: 'application/json',
    };
    if (csrfMeta) {
      reqHeaders['X-CSRF-TOKEN'] = csrfMeta;
    }

    (endpoint.params || []).forEach((p) => {
      if (p.in === 'header') {
        const val = (paramValues[p.name] ?? '').trim();
        if (val !== '') {
          reqHeaders[p.name] = val;
        }
      }
    });

    const fetchOptions: RequestInit = {
      method: endpoint.method,
      headers: reqHeaders,
    };

    if (endpoint.method === 'POST' || endpoint.method === 'PATCH') {
      reqHeaders['Content-Type'] = 'application/json';
      if (bodyText.trim() !== '') {
        try {
          JSON.parse(bodyText);
          fetchOptions.body = bodyText;
        } catch {
          setIsSending(false);
          onNotify('Format JSON pada Request Body tidak valid. Periksa tanda kutip atau koma.');
          return;
        }
      }
    }

    try {
      const res = await fetch(targetUrl, fetchOptions);
      const elapsed = Math.round(performance.now() - startTime);
      const rawText = await res.text();

      let formattedBody = rawText;
      if (rawText) {
        try {
          formattedBody = JSON.stringify(JSON.parse(rawText), null, 2);
        } catch {
          formattedBody = rawText;
        }
      } else {
        formattedBody = '// 204 No Content (Tidak ada body respons)';
      }

      setLiveResult({
        status: res.status,
        statusText: res.statusText,
        durationMs: elapsed,
        url: targetUrl,
        locationHeader: res.headers.get('Location'),
        body: formattedBody,
      });
    } catch (err: unknown) {
      const elapsed = Math.round(performance.now() - startTime);
      setLiveResult({
        status: 0,
        statusText: 'Network Error',
        durationMs: elapsed,
        url: targetUrl,
        locationHeader: null,
        body: `Gagal terhubung ke server API: ${err instanceof Error ? err.message : String(err)}`,
      });
    } finally {
      setIsSending(false);
    }
  };

  const activeExampleResponse = endpoint.responses[selectedResponseIdx] || endpoint.responses[0];

  return (
    <div
      id={`ep-${endpoint.id}`}
      className={`bg-white rounded-2xl border transition-all overflow-hidden ${
        isExpanded
          ? 'border-emerald-500/60 shadow-md ring-1 ring-emerald-500/15'
          : 'border-slate-200/80 shadow-xs hover:border-emerald-300 hover:shadow-sm'
      }`}
    >
      {/* Clickable Summary Header */}
      <button
        type="button"
        onClick={onToggle}
        className="w-full px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left hover:bg-slate-50/70 transition-colors cursor-pointer"
      >
        <div className="flex flex-wrap items-center gap-3 min-w-0">
          <span
            style={{ fontFamily: "'JetBrains Mono', monospace" }}
            className={`inline-flex items-center justify-center w-16 py-1 rounded-lg text-xs font-bold tracking-wide shrink-0 shadow-2xs ${methodStyle.badge}`}
          >
            {endpoint.method}
          </span>
          <code
            style={{ fontFamily: "'JetBrains Mono', monospace" }}
            className="text-xs sm:text-sm font-bold text-slate-900 break-all"
          >
            {endpoint.path}
          </code>
          <span className="text-xs sm:text-sm font-semibold text-slate-600 truncate">
            &mdash; {endpoint.title}
          </span>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
          <div className="flex flex-wrap items-center gap-1.5">
            {(endpoint.badges || []).map((b, idx) => (
              <span
                key={idx}
                className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200/70"
              >
                {b}
              </span>
            ))}
          </div>
          <span
            className={`material-symbols-outlined text-[22px] text-slate-400 transition-transform duration-200 ${
              isExpanded ? 'rotate-180 text-emerald-700' : ''
            }`}
          >
            expand_more
          </span>
        </div>
      </button>

      {/* Expanded Content */}
      {isExpanded && (
        <div className="border-t border-slate-100 bg-slate-50/40 px-5 py-5 space-y-5">
          {/* Summary & Switch Tabs */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <p className="text-sm text-slate-600 leading-relaxed max-w-3xl">{endpoint.summary}</p>

            <div className="inline-flex p-1 bg-slate-200/70 rounded-xl shrink-0 self-start">
              <button
                type="button"
                onClick={() => setActiveSubTab('docs')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  activeSubTab === 'docs'
                    ? 'bg-white text-emerald-800 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]">description</span>
                <span>Spesifikasi &amp; Contoh</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveSubTab('try')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  activeSubTab === 'try'
                    ? 'bg-emerald-700 text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]">play_arrow</span>
                <span>Coba Langsung (Try It)</span>
              </button>
            </div>
          </div>

          {endpoint.businessNote && (
            <div className="flex items-start gap-2.5 bg-emerald-50/90 border border-emerald-200 rounded-xl px-4 py-3 text-xs text-emerald-950">
              <span className="material-symbols-outlined text-[18px] text-emerald-700 shrink-0 mt-0.5">
                info
              </span>
              <span className="leading-relaxed">{endpoint.businessNote}</span>
            </div>
          )}

          {/* TAB 1: SPESIFIKASI & CONTOH */}
          {activeSubTab === 'docs' && (
            <div className="space-y-5">
              {/* Parameters Table */}
              {endpoint.params && endpoint.params.length > 0 && (
                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                  <div className="px-4 py-2.5 bg-slate-100/70 border-b border-slate-200 flex items-center gap-2">
                    <span className="material-symbols-outlined text-[17px] text-emerald-700">tune</span>
                    <h4 className="font-headline text-xs font-bold uppercase tracking-wider text-slate-700">
                      Parameter Request
                    </h4>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                        <tr>
                          <th className="px-4 py-2.5 font-bold">Nama</th>
                          <th className="px-4 py-2.5 font-bold">Lokasi</th>
                          <th className="px-4 py-2.5 font-bold">Tipe</th>
                          <th className="px-4 py-2.5 font-bold">Status</th>
                          <th className="px-4 py-2.5 font-bold">Keterangan</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {endpoint.params.map((p) => (
                          <tr key={p.name} className="hover:bg-slate-50/70">
                            <td className="px-4 py-2.5 font-mono font-bold text-slate-900">{p.name}</td>
                            <td className="px-4 py-2.5 uppercase font-semibold text-[11px] text-slate-500">
                              {p.in}
                            </td>
                            <td className="px-4 py-2.5 font-mono text-slate-600">{p.type}</td>
                            <td className="px-4 py-2.5">
                              {p.required ? (
                                <span className="px-2 py-0.5 rounded-md bg-rose-50 text-rose-700 font-bold text-[10px]">
                                  WAJIB
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-semibold text-[10px]">
                                  Opsional
                                </span>
                              )}
                            </td>
                            <td className="px-4 py-2.5 text-slate-600">{p.description}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Request Body & Response Examples Side by Side */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Left: Code Snippets / Request Payload */}
                <div className="bg-slate-900 rounded-xl overflow-hidden border border-slate-800 flex flex-col">
                  <div className="px-4 py-2.5 bg-slate-950/60 border-b border-slate-800 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      {(['curl', 'js', 'php'] as const).map((lang) => (
                        <button
                          key={lang}
                          type="button"
                          onClick={() => setSnippetLang(lang)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold uppercase transition-colors cursor-pointer ${
                            snippetLang === lang
                              ? 'bg-emerald-700 text-white'
                              : 'text-slate-400 hover:text-white hover:bg-slate-800'
                          }`}
                        >
                          {lang === 'js' ? 'JavaScript' : lang.toUpperCase()}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => copyText(generateSnippet(snippetLang), 'Cuplikan kode')}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold text-slate-300 hover:text-white hover:bg-slate-800 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[14px]">content_copy</span>
                      <span>Salin</span>
                    </button>
                  </div>
                  <pre
                    style={{ fontFamily: "'JetBrains Mono', monospace" }}
                    className="p-4 text-xs text-emerald-300 overflow-x-auto leading-relaxed flex-1"
                  >
                    {generateSnippet(snippetLang)}
                  </pre>

                  {endpoint.requestBody && (
                    <div className="border-t border-slate-800">
                      <div className="px-4 py-2 bg-slate-950/40 flex items-center justify-between">
                        <span className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
                          Contoh Request JSON
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            copyText(JSON.stringify(endpoint.requestBody, null, 2), 'Payload JSON')
                          }
                          className="text-[11px] text-emerald-400 hover:underline font-semibold cursor-pointer"
                        >
                          Salin Payload
                        </button>
                      </div>
                      <pre
                        style={{ fontFamily: "'JetBrains Mono', monospace" }}
                        className="p-4 text-xs text-slate-200 overflow-x-auto max-h-56 leading-relaxed"
                      >
                        {JSON.stringify(endpoint.requestBody, null, 2)}
                      </pre>
                    </div>
                  )}
                </div>

                {/* Right: Example Responses */}
                <div className="bg-slate-900 rounded-xl overflow-hidden border border-slate-800 flex flex-col">
                  <div className="px-4 py-2.5 bg-slate-950/60 border-b border-slate-800 flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {endpoint.responses.map((resp, idx) => {
                        const isSuccess = resp.status >= 200 && resp.status < 300;
                        return (
                          <button
                            key={resp.status + '-' + idx}
                            type="button"
                            onClick={() => setSelectedResponseIdx(idx)}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                              selectedResponseIdx === idx
                                ? isSuccess
                                  ? 'bg-emerald-700 text-white'
                                  : 'bg-amber-600 text-white'
                                : 'text-slate-400 hover:text-white hover:bg-slate-800'
                            }`}
                          >
                            HTTP {resp.status}
                          </button>
                        );
                      })}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        copyText(
                          activeExampleResponse?.body
                            ? JSON.stringify(activeExampleResponse.body, null, 2)
                            : '',
                          'Contoh respons'
                        )
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold text-slate-300 hover:text-white hover:bg-slate-800 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[14px]">content_copy</span>
                      <span>Salin</span>
                    </button>
                  </div>
                  <div className="px-4 py-2 bg-slate-950/30 border-b border-slate-800/80 text-[11px] font-semibold text-slate-400">
                    {activeExampleResponse?.label}
                  </div>
                  <pre
                    style={{ fontFamily: "'JetBrains Mono', monospace" }}
                    className="p-4 text-xs text-sky-200 overflow-x-auto max-h-80 leading-relaxed flex-1"
                  >
                    {activeExampleResponse?.body !== null
                      ? JSON.stringify(activeExampleResponse?.body, null, 2)
                      : '// HTTP 204 No Content (Badan respons kosong)'}
                  </pre>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: COBA LANGSUNG (TRY IT LIVE) */}
          {activeSubTab === 'try' && (
            <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 space-y-4 shadow-2xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div>
                  <h4 className="font-headline text-sm font-bold text-slate-900">
                    Simulasi Permintaan Langsung ke Server API
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Target URL: <code className="font-mono text-emerald-700 font-semibold">{fullExampleUrl}</code>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleSendLiveRequest}
                  disabled={isSending}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:bg-emerald-400 text-white font-bold text-xs shadow-xs transition-all cursor-pointer shrink-0"
                >
                  <span className="material-symbols-outlined text-[18px]">
                    {isSending ? 'sync' : 'send'}
                  </span>
                  <span>{isSending ? 'Mengirim Request...' : 'Kirim Request Live'}</span>
                </button>
              </div>

              {/* Params Inputs */}
              {endpoint.params && endpoint.params.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {endpoint.params.map((p) => (
                    <div key={p.name} className="space-y-1">
                      <label className="flex items-center justify-between text-xs font-bold text-slate-700">
                        <span>
                          {p.name}{' '}
                          <span className="text-[10px] uppercase font-semibold text-slate-400">
                            ({p.in})
                          </span>
                        </span>
                        {p.required && <span className="text-[10px] text-rose-600">Wajib</span>}
                      </label>
                      <input
                        type="text"
                        value={paramValues[p.name] ?? ''}
                        onChange={(e) =>
                          setParamValues((prev) => ({ ...prev, [p.name]: e.target.value }))
                        }
                        placeholder={p.defaultValue || `Masukkan ${p.name}...`}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono text-slate-900 focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20"
                      />
                    </div>
                  ))}
                </div>
              )}

              {/* Body JSON Editor */}
              {(endpoint.method === 'POST' || endpoint.method === 'PATCH') && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-700">
                      Request Body (JSON)
                    </label>
                    {endpoint.requestBody && (
                      <button
                        type="button"
                        onClick={() => setBodyText(JSON.stringify(endpoint.requestBody, null, 2))}
                        className="text-[11px] font-bold text-emerald-700 hover:underline cursor-pointer"
                      >
                        Reset ke Contoh Awal
                      </button>
                    )}
                  </div>
                  <textarea
                    rows={7}
                    value={bodyText}
                    onChange={(e) => setBodyText(e.target.value)}
                    style={{ fontFamily: "'JetBrains Mono', monospace" }}
                    className="w-full p-3 rounded-xl border border-slate-300 bg-slate-50 text-xs text-slate-900 focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 leading-relaxed"
                    placeholder="{ }"
                  />
                </div>
              )}

              {/* Live Response Result */}
              {liveResult && (
                <div className="rounded-xl overflow-hidden border border-slate-800 bg-slate-900">
                  <div className="px-4 py-2.5 bg-slate-950/70 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`px-2.5 py-0.5 rounded-md text-xs font-bold ${
                          liveResult.status >= 200 && liveResult.status < 300
                            ? 'bg-emerald-600 text-white'
                            : liveResult.status >= 400 && liveResult.status < 500
                            ? 'bg-amber-600 text-white'
                            : 'bg-rose-600 text-white'
                        }`}
                      >
                        HTTP {liveResult.status} {liveResult.statusText}
                      </span>
                      <span className="text-[11px] font-mono text-slate-400">
                        {liveResult.durationMs} ms
                      </span>
                      {liveResult.locationHeader && (
                        <span className="text-[11px] font-mono text-emerald-400 truncate max-w-xs">
                          Location: {liveResult.locationHeader}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => copyText(liveResult.body, 'Hasil respons live')}
                      className="text-[11px] font-semibold text-slate-300 hover:text-white cursor-pointer"
                    >
                      Salin Output
                    </button>
                  </div>
                  <pre
                    style={{ fontFamily: "'JetBrains Mono', monospace" }}
                    className="p-4 text-xs text-emerald-200 overflow-x-auto max-h-80 leading-relaxed"
                  >
                    {liveResult.body}
                  </pre>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
