import React, { useState } from 'react';
import { EXPO_APP_JS_CODE } from '../data/expoCode';
import { X, Copy, Check, Terminal, Smartphone, Download, CheckCircle } from 'lucide-react';

interface ExpoCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ExpoCodeModal: React.FC<ExpoCodeModalProps> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(EXPO_APP_JS_CODE);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleDownload = () => {
    const element = document.createElement('a');
    const file = new Blob([EXPO_APP_JS_CODE], { type: 'text/javascript' });
    element.href = URL.createObjectURL(file);
    element.download = 'App.js';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-xs animate-in fade-in">
      <div className="bg-[#0D1E36] border border-[#D4AF37] rounded-3xl max-w-4xl w-full h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        
        {/* Modal Header */}
        <div className="p-4 sm:p-5 bg-[#091526] border-b border-[#1A3866] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-[#0F2C59] border border-[#D4AF37]/50 text-[#D4AF37]">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-white font-arabic-calligraphy">
                  كود التطبيق الموحد لمنصة Expo (React Native)
                </h2>
                <span className="text-[11px] font-mono bg-[#D4AF37]/20 text-[#D4AF37] border border-[#D4AF37]/30 px-2 py-0.5 rounded-md">
                  App.js
                </span>
              </div>
              <p className="text-xs text-gray-300">
                جاهز للنسخ والتشغيل المباشر داخل مشروع Expo أو Expo Snack
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleDownload}
              className="p-2 sm:px-3 sm:py-2 rounded-xl bg-[#0F2C59] hover:bg-[#1A3F75] border border-[#1A3866] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              title="تحميل ملف App.js"
            >
              <Download className="w-4 h-4 text-[#D4AF37]" />
              <span className="hidden sm:inline">تحميل App.js</span>
            </button>

            <button
              onClick={handleCopy}
              className="p-2 sm:px-4 sm:py-2 rounded-xl bg-[#D4AF37] hover:bg-[#c29e2c] text-[#0F2C59] text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-md"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>تم النسخ بنجاح!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>نسخ الكود بالكامل</span>
                </>
              )}
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-xl text-gray-400 hover:text-white hover:bg-[#1A3866] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Setup Instructions Card */}
        <div className="bg-[#0B1A2E] p-3 sm:p-4 border-b border-[#1A3866] text-xs text-gray-200">
          <div className="flex items-center gap-2 text-[#D4AF37] font-bold mb-1.5">
            <Terminal className="w-4 h-4" />
            <span>طريقة التشغيل السريع في Expo CLI:</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] font-mono text-gray-300" dir="ltr">
            <div className="bg-[#050C17] p-2 rounded-lg border border-[#173056]">
              1. npx create-expo-app Al-Risalah-App
            </div>
            <div className="bg-[#050C17] p-2 rounded-lg border border-[#173056]">
              2. npx expo install react-native-webview @expo/vector-icons
            </div>
          </div>
        </div>

        {/* Code Content Container */}
        <div className="flex-1 overflow-auto p-4 bg-[#050D19] font-mono text-xs text-gray-200" dir="ltr">
          <pre className="whitespace-pre overflow-x-auto leading-relaxed selection:bg-[#D4AF37]/30 selection:text-white">
            <code>{EXPO_APP_JS_CODE}</code>
          </pre>
        </div>

        {/* Footer */}
        <div className="p-3 bg-[#091526] border-t border-[#1A3866] flex items-center justify-between text-xs text-gray-400">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-400" />
            <span>يتضمن المشغل الداخلي الذكي، حماية خطأ 153 لقوائم التشغيل، والبيانات الاحتياطية.</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-[#0F2C59] text-white hover:bg-[#1A3F75] transition-colors cursor-pointer"
          >
            إغلاق
          </button>
        </div>

      </div>
    </div>
  );
};
