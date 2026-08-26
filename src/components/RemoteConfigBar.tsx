import React, { useState } from 'react';
import { Globe, RefreshCw, CheckCircle, Database, Settings2, ChevronDown, ChevronUp } from 'lucide-react';

interface RemoteConfigBarProps {
  remoteUrl: string;
  onUpdateRemoteUrl: (url: string) => void;
  isOnlineLoaded: boolean;
  onRefresh: () => void;
  isRefreshing: boolean;
  onResetFallback: () => void;
}

export const RemoteConfigBar: React.FC<RemoteConfigBarProps> = ({
  remoteUrl,
  onUpdateRemoteUrl,
  isOnlineLoaded,
  onRefresh,
  isRefreshing,
  onResetFallback,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [inputUrl, setInputUrl] = useState(remoteUrl);

  const handleApplyUrl = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateRemoteUrl(inputUrl);
  };

  return (
    <div className="bg-[#FAF7F0] border border-[#EADFC7] rounded-2xl p-3 sm:p-3.5 shadow-xs transition-all">
      <div className="flex items-center justify-between gap-2">
        {/* Status Indicator */}
        <div className="flex items-center gap-2 text-xs">
          <div className="flex items-center gap-1.5 font-bold">
            {isOnlineLoaded ? (
              <span className="flex items-center gap-1 text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded-md">
                <Globe className="w-3.5 h-3.5" />
                متصل برابط مباشر (Online API)
              </span>
            ) : (
              <span className="flex items-center gap-1 text-[#8C6B16] bg-[#FAF5E8] px-2 py-0.5 rounded-md border border-[#EADFC7]">
                <Database className="w-3.5 h-3.5 text-[#D4AF37]" />
                البيانات الاحتياطية المعتمدة (Fallback Data)
              </span>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-xs font-semibold text-[#0F2C59] hover:text-[#D4AF37] flex items-center gap-1 cursor-pointer transition-colors px-2 py-1"
          >
            <Settings2 className="w-3.5 h-3.5" />
            <span>إعداد رابط JSON</span>
            {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>
        </div>
      </div>

      {/* Expanded Remote URL Configuration Form */}
      {isExpanded && (
        <div className="mt-3 pt-3 border-t border-[#EADFC7] space-y-2.5 animate-in fade-in">
          <p className="text-[11px] text-[#0F2C59]/70 leading-relaxed">
            يمكنك إدخال رابط JSON خارجي (Remote API / JSON URL) لجلب القصص ديناميكياً. عند تعذر الاتصال يتم الرجوع تلقائياً للبيانات الاحتياطية.
          </p>

          <form onSubmit={handleApplyUrl} className="flex flex-col sm:flex-row gap-2">
            <input
              type="url"
              value={inputUrl}
              onChange={(e) => setInputUrl(e.target.value)}
              placeholder="https://api.example.com/stories.json"
              className="flex-1 bg-white border border-[#EADFC7] focus:border-[#D4AF37] rounded-xl px-3 py-1.5 text-xs text-[#0F2C59] outline-hidden font-mono"
              dir="ltr"
            />
            <div className="flex items-center gap-1.5">
              <button
                type="submit"
                className="px-3 py-1.5 bg-[#0F2C59] text-white hover:bg-[#184282] rounded-xl text-xs font-bold transition-colors cursor-pointer"
              >
                تطبيق وجلب
              </button>
              <button
                type="button"
                onClick={onResetFallback}
                className="px-3 py-1.5 bg-white border border-[#EADFC7] text-[#0F2C59] hover:bg-[#FAF7F0] rounded-xl text-xs font-medium transition-colors cursor-pointer"
              >
                استعادة الافتراضي
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
