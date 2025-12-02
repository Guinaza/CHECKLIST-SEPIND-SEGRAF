import React from 'react';
import { CHECKLIST_CATEGORIES, TRAMITACAO_COLUMNS, TRAMITACAO_OPTIONS, ReportData } from '../types';
import { ClipboardCheck, CheckCircle2, AlertTriangle, Check } from 'lucide-react';

interface Props {
  data: ReportData;
}

// A4 width at 96 DPI is approximately 794px.
// 1cm is approximately 37.8px. We use 38px for margins.
export const PDFReport = React.forwardRef<HTMLDivElement, Props>(({ data }, ref) => {
  const tramitacaoHasAnyChecked = Object.values(data.tramitacaoChecked).some(Boolean);
  const mainItemsCheckedCount = Object.values(data.checkedItems).filter(Boolean).length;
  const totalItems = CHECKLIST_CATEGORIES.reduce((acc, c) => acc + c.items.length, 0) + 1;
  const currentCheckedCount = mainItemsCheckedCount + (tramitacaoHasAnyChecked ? 1 : 0);
  const allChecked = currentCheckedCount === totalItems;

  return (
    <div 
      ref={ref} 
      className="bg-white text-slate-900 font-sans leading-tight relative"
      style={{
        width: '794px', // Exact A4 width
        height: '1123px', // Exact A4 height
        padding: '38px', // 1cm margin all around
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column'
      }}
    >
      {/* Top Section: Header + Info combined to save space */}
      {/* Matching the App Header Dark Theme */}
      <div className="pdf-section bg-gradient-to-r from-slate-900 to-slate-800 text-white p-4 rounded-lg mb-3 shadow-sm flex items-start justify-between">
        <div className="flex items-center gap-3">
            <div className="bg-white/10 p-1.5 rounded text-white">
                <ClipboardCheck size={28} />
            </div>
            <div>
                <h1 className="text-lg font-bold tracking-tight text-white">CHECKLIST DE PRODUÇÃO SEPIND</h1>
                <p className="text-slate-300 text-[9px] font-normal uppercase">SEGRAF - SECRETARIA DE EDITORAÇÃO E PUBLICAÇÕES DO SENADO FEDERAL - <span className="font-bold">Versão 1.1 (30-11-25)</span></p>
            </div>
        </div>
        <div className="text-right">
             <div className={`
                inline-flex items-center gap-1 px-3 py-1.5 rounded-md text-[10px] font-bold uppercase border
                ${allChecked 
                  ? 'bg-green-500 border-green-400 text-white' 
                  : 'bg-white/90 text-red-700 border-white'}
             `}>
                {allChecked ? <>LIBERADO <CheckCircle2 size={14} className="text-white"/></> : <>PENDENTE <AlertTriangle size={14}/></>}
             </div>
        </div>
      </div>

      {/* Info Strip */}
      <div className="pdf-section bg-slate-50 border border-slate-200 rounded p-3 mb-3 grid grid-cols-4 gap-4 text-[10px]">
         <div>
            <span className="text-slate-500 font-bold uppercase block text-[8px] mb-0.5">Ordem de Serviço</span>
            <span className="font-bold text-base text-slate-900">{data.osNumber || '---'}</span>
         </div>
         <div className="col-span-2">
            <span className="text-slate-500 font-bold uppercase block text-[8px] mb-0.5">Operador Responsável</span>
            <span className="font-bold text-base text-slate-900">{data.responsibleName || '---'}</span>
         </div>
         <div className="text-right">
            <span className="text-slate-500 font-bold uppercase block text-[8px] mb-0.5">Data / Hora</span>
            <span className="font-bold text-slate-900 text-xs">{data.timestamp}</span>
         </div>
      </div>

      {/* Main Checklist Items - Single Column, Condensed */}
      <div className="flex-1 flex flex-col gap-2">
        {CHECKLIST_CATEGORIES.map((category, catIndex) => (
          <div key={catIndex} className="pdf-section break-inside-avoid">
            {/* Category Title with Green Bar */}
            <h2 className="font-bold text-slate-800 text-[11px] mb-1 uppercase bg-green-100 py-1.5 px-2 rounded">
                {category.title}
            </h2>
            <div className="space-y-1">
              {category.items.map((item, itemIndex) => {
                const isChecked = !!data.checkedItems[`${catIndex}-${itemIndex}`];
                return (
                  <div key={itemIndex} className={`
                    flex items-center gap-2 p-1 rounded border
                    ${isChecked ? 'bg-green-50 border-green-200' : 'bg-transparent border-transparent'}
                  `}>
                     {/* Checkbox Container */}
                     <div className={`
                        w-3.5 h-3.5 flex items-center justify-center border rounded-[3px] flex-shrink-0 transition-colors
                        ${isChecked 
                          ? 'bg-green-500 border-green-500' 
                          : 'border-slate-300 bg-white'}
                     `}>
                        {isChecked && <Check size={10} className="text-white" strokeWidth={4} />}
                     </div>
                     {/* Text - aligned center */}
                     <span className={`text-[10px] pt-[1px] ${isChecked ? 'text-slate-900 font-medium' : 'text-slate-500'}`}>
                       {item}
                     </span>
                  </div>
                )
              })}
            </div>
          </div>
        ))}

        {/* Tramitação */}
        <div className="pdf-section break-inside-avoid mt-2">
           {/* Tramitação Title with Green Bar */}
           <h2 className="font-bold text-slate-800 text-[11px] mb-1.5 uppercase bg-green-100 py-1.5 px-2 rounded">
              7. Informações para a tramitação da chefia
           </h2>
           <div className="border border-slate-200 rounded-lg p-2 bg-slate-50">
             <div className="grid grid-cols-3 gap-3">
               {TRAMITACAO_COLUMNS.map((column, colIndex) => (
                 <div key={colIndex}>
                   <h3 className="font-bold text-center text-[9px] mb-1 text-slate-700 bg-white border border-slate-200 rounded py-1">{column}</h3>
                   <div className="space-y-1 px-1">
                     {TRAMITACAO_OPTIONS.map((option, optIndex) => {
                       const isChecked = !!data.tramitacaoChecked[`tram-${colIndex}-${optIndex}`];
                       return (
                         <div key={optIndex} className={`
                            flex items-center gap-1.5 p-1 rounded border
                            ${isChecked ? 'bg-green-50 border-green-200' : 'border-transparent'}
                         `}>
                            <div className={`
                                w-3 h-3 rounded-full border flex items-center justify-center flex-shrink-0
                                ${isChecked ? 'bg-green-500 border-green-500' : 'border-slate-300 bg-white'}
                            `}>
                                {isChecked && <div className="w-1 h-1 bg-white rounded-full" />}
                            </div>
                            <span className={`text-[9px] pt-[1px] ${isChecked ? 'font-bold text-slate-900' : 'text-slate-500'}`}>{option}</span>
                         </div>
                       );
                     })}
                   </div>
                 </div>
               ))}
             </div>
           </div>
        </div>
      </div>
      
      {/* Signature */}
      <div className="pdf-section mt-auto pt-6 flex justify-between items-end break-inside-avoid">
          <div className="text-center">
             <div className="w-64 border-b border-slate-800 mb-1"></div>
             <p className="text-[10px] font-bold text-slate-800 uppercase">Assinatura do Responsável</p>
          </div>
          <div className="text-right text-[8px] text-slate-400">
             <p>SEGRAF • SEPIND • Checklist de Produção</p>
          </div>
      </div>

    </div>
  );
});

PDFReport.displayName = "PDFReport";