
import React, { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { VisaInfoResponse, Country } from '../types';
import { ExternalLink, AlertCircle, Plane, CheckCircle2, AlertTriangle, Info, RefreshCw, Calculator, Upload, FileText, Trash2, Eye, Plus, X, CalendarDays, Clock, ShieldCheck, Landmark, TrendingUp, TrendingDown, PieChart, MessageCircle } from 'lucide-react';
import { EXCHANGE_RATES } from '../constants';

interface VisaResultProps {
  data: VisaInfoResponse;
  origin: Country;
  destination: Country;
}

// Custom components for Markdown rendering
const MarkdownComponents = {
  h1: ({ ...props }) => <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white mb-6 border-b-2 border-slate-200 dark:border-slate-700 pb-4" {...props} />,
  h2: ({ ...props }: React.HTMLAttributes<HTMLHeadingElement>) => {
    const text = typeof props.children === 'string' ? props.children : '';
    
    if (text.includes('رسوم') || text.includes('Fees')) {
        return (
            <div className="flex items-center gap-2 mt-8 mb-4 text-lg font-bold text-emerald-700 dark:text-emerald-400 border-r-4 border-emerald-500 pr-3 bg-emerald-50 dark:bg-emerald-900/10 py-2 rounded-l-md">
                <Calculator className="w-6 h-6" />
                <h2 {...props} />
            </div>
        )
    }
    if (text.includes('مستندات') || text.includes('Documents')) {
        return (
            <div className="flex items-center gap-2 mt-8 mb-4 text-lg font-bold text-blue-700 dark:text-blue-400 border-r-4 border-blue-500 pr-3 bg-blue-50 dark:bg-blue-900/10 py-2 rounded-l-md">
                <FileText className="w-6 h-6" />
                <h2 {...props} />
            </div>
        )
    }
    if (text.includes('رفض') || text.includes('Red Flags') || text.includes('تحذير')) {
        return (
            <div className="flex items-center gap-2 mt-8 mb-4 text-lg font-bold text-red-700 dark:text-red-400 border-r-4 border-red-500 pr-3 bg-red-50 dark:bg-red-900/10 py-2 rounded-l-md">
                <AlertTriangle className="w-6 h-6" />
                <h2 {...props} />
            </div>
        )
    }
    if (text.includes('مقابلة') || text.includes('Interview')) {
        return (
            <div className="flex items-center gap-2 mt-8 mb-4 text-lg font-bold text-purple-700 dark:text-purple-400 border-r-4 border-purple-500 pr-3 bg-purple-50 dark:bg-purple-900/10 py-2 rounded-l-md">
                <MessageCircle className="w-6 h-6" />
                <h2 {...props} />
            </div>
        )
    }

    return <h2 className="text-xl font-bold text-slate-800 dark:text-slate-200 mt-8 mb-4" {...props} />;
  },
  h3: ({ ...props }) => <h3 className="text-md font-bold text-slate-700 dark:text-slate-300 mt-4 mb-2" {...props} />,
  p: ({ ...props }) => <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-2 text-sm md:text-base" {...props} />,
  ul: ({ ...props }) => <ul className="list-disc list-inside space-y-1.5 mb-4 text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 p-4 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm" {...props} />,
  li: ({ ...props }) => <li className="marker:text-slate-400 dark:marker:text-slate-500 pl-2" {...props} />,
  strong: ({ ...props }) => <strong className="font-bold text-slate-900 dark:text-white bg-slate-100 dark:bg-slate-800 px-1 rounded" {...props} />,
  a: ({ ...props }) => (
    <a 
      className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 hover:underline font-medium" 
      target="_blank" 
      rel="noopener noreferrer" 
      {...props} 
    />
  ),
};

const CurrencyConverter: React.FC<{ origin: Country; destination: Country }> = ({ origin, destination }) => {
  const [amount, setAmount] = useState<number | string>(100);
  const [fromCurrency, setFromCurrency] = useState(destination.currencyCode || 'USD');
  const [toCurrency, setToCurrency] = useState(origin.currencyCode || 'SAR');
  const [result, setResult] = useState<number | null>(null);

  const currencyOptions = Array.from(new Set(['USD', 'EUR', origin.currencyCode, destination.currencyCode].filter(Boolean)));

  const handleConvert = () => {
    const val = parseFloat(amount.toString());
    if (isNaN(val)) {
      setResult(null);
      return;
    }
    const fromRate = EXCHANGE_RATES[fromCurrency] || 1;
    const toRate = EXCHANGE_RATES[toCurrency] || 1;
    setResult((val / fromRate) * toRate);
  };

  useEffect(() => {
    handleConvert();
  }, [amount, fromCurrency, toCurrency]);

  return (
    <div className="mt-6 bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
      <div className="bg-slate-50 dark:bg-slate-900 px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2">
        <Calculator className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
        <h3 className="font-bold text-slate-800 dark:text-slate-200 text-sm">محول العملات (لتقدير التكلفة)</h3>
      </div>
      <div className="p-4 grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] gap-3 items-end" dir="ltr">
        <div className="flex flex-col gap-1">
          <div className="flex rounded-lg shadow-sm">
             <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="block w-full rounded-l-lg border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-900 py-2 pl-3 pr-2 text-sm border text-slate-900 dark:text-white"
            />
            <select
              value={fromCurrency}
              onChange={(e) => setFromCurrency(e.target.value)}
              className="rounded-r-lg border border-l-0 border-gray-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 py-2 pl-2 text-sm font-semibold text-slate-900 dark:text-white"
            >
              {currencyOptions.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>
        <div className="flex items-center justify-center pb-2 text-slate-400"><RefreshCw className="w-4 h-4" /></div>
        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between rounded-lg border border-emerald-100 dark:border-emerald-900 bg-emerald-50/50 dark:bg-emerald-900/10 py-2 px-3 h-[38px]">
             <span className="font-bold text-emerald-700 dark:text-emerald-400">{result !== null ? result.toLocaleString(undefined, { maximumFractionDigits: 2 }) : '---'}</span>
             <span className="text-xs font-bold text-emerald-600 dark:text-emerald-500">{toCurrency}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

const BankStatementAnalyzer: React.FC = () => {
  const [data, setData] = useState(
    Array.from({ length: 6 }).map((_, i) => ({ 
      month: `شهر ${i + 1}`, 
      credit: 0, 
      debit: 0 
    }))
  );

  const updateVal = (index: number, field: 'credit' | 'debit', val: string) => {
    const newData = [...data];
    newData[index][field] = parseFloat(val) || 0;
    setData(newData);
  };

  const totalCredit = data.reduce((acc, cur) => acc + cur.credit, 0);
  const totalDebit = data.reduce((acc, cur) => acc + cur.debit, 0);
  const netIncome = totalCredit - totalDebit;
  const avgDisposable = netIncome / 6;
  const savingsRatio = totalCredit > 0 ? (netIncome / totalCredit) * 100 : 0;

  const getRiskAssessment = () => {
    if (netIncome < 0) return { status: 'خطر مرتفع', color: 'text-red-600', bg: 'bg-red-100 dark:bg-red-900/30', icon: AlertTriangle, msg: 'المصروفات أعلى من الدخل. هذا مؤشر سلبي قوي للسفارة.' };
    if (savingsRatio < 10) return { status: 'حذر', color: 'text-amber-600', bg: 'bg-amber-100 dark:bg-amber-900/30', icon: AlertCircle, msg: 'نسبة الادخار منخفضة. يفضل دعم الحساب بمصدر دخل إضافي.' };
    return { status: 'جيد جداً', color: 'text-emerald-600', bg: 'bg-emerald-100 dark:bg-emerald-900/30', icon: CheckCircle2, msg: 'التدفق المالي يبدو مستقراً ومناسباً لتغطية نفقات السفر.' };
  };

  const assessment = getRiskAssessment();

  return (
    <div className="mt-8 bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
      <div className="bg-slate-50 dark:bg-slate-900 px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2">
        <Landmark className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
        <h3 className="font-bold text-slate-800 dark:text-slate-200 text-sm">🇬🇧 محلل كشف الحساب (معايير بريطانيا)</h3>
      </div>
      
      <div className="p-4">
        <div className="text-xs text-slate-500 dark:text-slate-400 mb-4 bg-indigo-50 dark:bg-indigo-900/20 p-3 rounded border border-indigo-100 dark:border-indigo-800">
          <Info className="w-3 h-3 inline ml-1" /> 
          أدخل مجموع الإيداعات (الراتب/التحويلات) ومجموع السحوبات (المصاريف) لكل شهر من الـ 6 أشهر الأخيرة لتقييم الملاءة المالية.
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-right">
            <thead className="bg-slate-50 dark:bg-slate-900 text-slate-500 dark:text-slate-400">
              <tr>
                <th className="p-2 rounded-r-lg">الشهر</th>
                <th className="p-2 text-emerald-600 dark:text-emerald-400">إيداع (In)</th>
                <th className="p-2 text-red-600 dark:text-red-400 rounded-l-lg">سحب (Out)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {data.map((row, idx) => (
                <tr key={idx}>
                  <td className="p-2 font-medium text-slate-700 dark:text-slate-300">{row.month}</td>
                  <td className="p-2">
                    <input 
                      type="number" 
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded px-2 py-1 focus:ring-1 focus:ring-emerald-500 outline-none"
                      placeholder="0.00"
                      onChange={(e) => updateVal(idx, 'credit', e.target.value)}
                    />
                  </td>
                  <td className="p-2">
                    <input 
                      type="number" 
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded px-2 py-1 focus:ring-1 focus:ring-red-500 outline-none"
                      placeholder="0.00"
                      onChange={(e) => updateVal(idx, 'debit', e.target.value)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Analysis Result */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-lg border border-slate-100 dark:border-slate-800">
             <h4 className="text-xs font-bold text-slate-500 mb-3 flex items-center gap-1"><PieChart className="w-3 h-3" /> ملخص 6 شهور</h4>
             <div className="space-y-2 text-sm">
               <div className="flex justify-between">
                 <span>إجمالي الدخل:</span>
                 <span className="font-mono font-bold text-emerald-600">{totalCredit.toLocaleString()}</span>
               </div>
               <div className="flex justify-between">
                 <span>إجمالي المصروفات:</span>
                 <span className="font-mono font-bold text-red-600">{totalDebit.toLocaleString()}</span>
               </div>
               <div className="flex justify-between pt-2 border-t border-slate-200 dark:border-slate-700">
                 <span>صافي الدخل (Disposable):</span>
                 <span className={`font-mono font-bold ${netIncome >= 0 ? 'text-indigo-600' : 'text-red-600'}`}>{netIncome.toLocaleString()}</span>
               </div>
             </div>
          </div>

          <div className={`p-4 rounded-lg border flex flex-col justify-center ${assessment.bg} border-transparent`}>
             <div className="flex items-center gap-2 mb-2">
                <assessment.icon className={`w-5 h-5 ${assessment.color}`} />
                <h4 className={`font-bold ${assessment.color}`}>تقييم الملاءة: {assessment.status}</h4>
             </div>
             <p className="text-xs text-slate-700 dark:text-slate-300 opacity-90 leading-relaxed">
               {assessment.msg}
             </p>
             {netIncome > 0 && (
                <div className="mt-3 text-xs font-medium text-slate-600 dark:text-slate-400">
                  متوسط الفائض الشهري: <span className="font-bold text-slate-900 dark:text-white">{avgDisposable.toLocaleString(undefined, {maximumFractionDigits: 0})}</span>
                </div>
             )}
          </div>
        </div>
      </div>
    </div>
  );
};

const DocumentWallet: React.FC = () => {
  const [docs, setDocs] = useState<any[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem('visa_app_docs');
    if (stored) { try { setDocs(JSON.parse(stored)); } catch {} }
  }, []);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    const reader = new FileReader();
    reader.onloadend = () => {
      const newDoc = { id: Date.now().toString(), fileName: file.name, data: reader.result as string };
      const updated = [...docs, newDoc];
      try {
        localStorage.setItem('visa_app_docs', JSON.stringify(updated));
        setDocs(updated);
      } catch { alert('Storage full'); }
      setIsUploading(false);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="mt-8 bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
      <div className="bg-slate-50 dark:bg-slate-900 px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
        <h3 className="font-bold text-slate-800 dark:text-slate-200 text-sm flex items-center gap-2"><FileText className="w-4 h-4" /> ملفات العميل</h3>
        <label className="cursor-pointer text-xs bg-indigo-600 text-white px-3 py-1.5 rounded-md hover:bg-indigo-700 transition flex items-center gap-1">
          <Upload className="w-3 h-3" /> {isUploading ? '...' : 'رفع'}
          <input type="file" className="hidden" onChange={handleFileUpload} />
        </label>
      </div>
      <div className="p-4 space-y-2">
        {docs.length === 0 ? <p className="text-xs text-slate-400 text-center">لا توجد مستندات مرفقة</p> : 
          docs.map(d => (
            <div key={d.id} className="flex justify-between items-center p-2 bg-slate-50 dark:bg-slate-900 rounded border border-slate-100 dark:border-slate-800">
              <span className="text-xs truncate max-w-[150px]">{d.fileName}</span>
              <button onClick={() => {
                const n = docs.filter(x => x.id !== d.id);
                setDocs(n);
                localStorage.setItem('visa_app_docs', JSON.stringify(n));
              }} className="text-red-500 hover:bg-red-50 p-1 rounded"><Trash2 className="w-3 h-3" /></button>
            </div>
          ))
        }
      </div>
    </div>
  );
};

const VisaResult: React.FC<VisaResultProps> = ({ data, origin, destination }) => {
  const enhanceContent = (text: string) => {
    const currencyPattern = /(?<!\*\*)(\b\d+(?:\.\d+)?\s?(?:USD|EUR|GBP|SAR|AED|EGP|TRY)\b)(?!\*\*)/gi;
    return text.replace(currencyPattern, '**$&**');
  };

  const isUK = destination.code === 'GB';

  return (
    <div className="w-full animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Agency Disclaimer - High Priority */}
      <div className="bg-slate-800 text-slate-200 p-4 rounded-xl mb-6 text-sm border-l-4 border-yellow-500 shadow-lg">
        <div className="flex items-start gap-3">
            <ShieldCheck className="w-6 h-6 text-yellow-500 shrink-0 mt-1" />
            <div>
                <h4 className="font-bold text-white mb-1">تنبيه هام للشركات والوكلاء (Agency Use Only)</h4>
                <p className="opacity-90 text-xs leading-relaxed">
                    هذا التقرير تم إنشاؤه بواسطة الذكاء الاصطناعي بناءً على البيانات المتاحة أونلاين. 
                    بينما نسعى للدقة بنسبة 100%، يجب على موظف التأشيرات **دائماً** مطابقة الرسوم والمتطلبات مع الموقع الرسمي للسفارة قبل اعتماد الملف للعميل، حيث أن القوانين القنصلية قد تتغير فجأة بدون إشعار مسبق.
                </p>
            </div>
        </div>
      </div>

      {/* Summary Card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden mb-6">
        <div className="bg-slate-50 dark:bg-slate-950 p-6 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">ملف متطلبات التأشيرة</h2>
              <p className="text-slate-500 dark:text-slate-400 text-xs mt-1 font-mono">
                 REF: {new Date().getTime().toString().slice(-6)} | {new Date().toLocaleDateString('en-GB')}
              </p>
            </div>
            <div className="bg-white dark:bg-slate-900 p-2 rounded-lg border border-slate-200 dark:border-slate-800">
               <Plane className="w-6 h-6 text-slate-700 dark:text-slate-300" />
            </div>
          </div>
        </div>
        
        <div className="p-6 md:p-8">
          <div className="prose prose-slate dark:prose-invert max-w-none text-right" dir="rtl">
            <ReactMarkdown components={MarkdownComponents}>
              {enhanceContent(data.markdown)}
            </ReactMarkdown>

            {/* UK Specific Tool */}
            {isUK && <BankStatementAnalyzer />}

            <CurrencyConverter origin={origin} destination={destination} />
            <DocumentWallet />

            <div className="mt-8 p-4 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-100 dark:border-slate-700">
               <p className="text-xs text-slate-500 dark:text-slate-400 flex items-start gap-2">
                  <Info className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                     <strong>تنويه هام:</strong> متطلبات التأشيرات تخضع للتغيير المستمر. المعلومات الواردة أعلاه هي لأغراض إرشادية فقط. يرجى التحقق دائماً من المصادر الرسمية للسفارة أو القنصلية المعنية قبل السفر.
                  </span>
               </p>
            </div>
          </div>
        </div>
      </div>

      {/* Sources & Timestamp */}
      <div className="bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 mb-12">
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-2">
          <AlertCircle className="w-4 h-4" /> المصادر المعتمدة في التقرير
        </h3>
        <div className="grid gap-2">
            {data.sources.length > 0 ? data.sources.map((source, idx) => (
            <a key={idx} href={source.url} className="flex items-center gap-2 text-xs text-blue-600 dark:text-blue-400 hover:underline truncate">
                <ExternalLink className="w-3 h-3 shrink-0" /> {source.title}
            </a>
            )) : <span className="text-xs text-slate-400">تم الاعتماد على المعلومات العامة للسفارات.</span>}
        </div>
        <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 text-center">
             <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center justify-center gap-1 font-medium">
              <Clock className="w-3 h-3" /> 
              آخر تحديث للبيانات: <span dir="ltr">{new Date(data.generatedAt).toLocaleString('ar-EG')}</span>
             </p>
        </div>
      </div>
    </div>
  );
};

export default VisaResult;
