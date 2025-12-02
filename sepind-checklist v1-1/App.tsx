import React, { useState, useRef } from 'react';
import { CHECKLIST_CATEGORIES, TRAMITACAO_COLUMNS, TRAMITACAO_OPTIONS, TOTAL_ITEMS } from './types';
import { ChecklistCard } from './components/ChecklistCard';
import { generatePDF } from './services/pdfService';
import { PDFReport } from './components/PDFReport';
import { ClipboardCheck, Download, RotateCcw, User, Hash, AlertTriangle, CheckCircle2 } from 'lucide-react';

const App: React.FC = () => {
  const [osNumber, setOsNumber] = useState('');
  const [responsibleName, setResponsibleName] = useState('');
  const [checkedItems, setCheckedItems] = useState<{ [key: string]: boolean }>({});
  const [tramitacaoChecked, setTramitacaoChecked] = useState<{ [key: string]: boolean }>({});
  const [isGenerating, setIsGenerating] = useState(false);
  
  // Ref for the hidden report component
  const reportRef = useRef<HTMLDivElement>(null);

  // Logic to count Checked Items
  const tramitacaoHasAnyChecked = Object.values(tramitacaoChecked).some(Boolean);
  const mainItemsCheckedCount = Object.values(checkedItems).filter(Boolean).length;
  
  // Total progress logic: Main items + 1 (representing the whole tramitacao block)
  const currentCheckedCount = mainItemsCheckedCount + (tramitacaoHasAnyChecked ? 1 : 0);
  const allChecked = currentCheckedCount === TOTAL_ITEMS;

  const handleCheckChange = (categoryIndex: number, itemIndex: number) => {
    const key = `${categoryIndex}-${itemIndex}`;
    setCheckedItems(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleTramitacaoChange = (colIndex: number, optIndex: number) => {
    setTramitacaoChecked(prev => {
      const newState = { ...prev };
      const targetKey = `tram-${colIndex}-${optIndex}`;
      const wasChecked = !!newState[targetKey];

      // First, uncheck everything in this specific column
      TRAMITACAO_OPTIONS.forEach((_, idx) => {
        const key = `tram-${colIndex}-${idx}`;
        newState[key] = false;
      });

      // Then, if the target wasn't checked originally, check it.
      if (!wasChecked) {
        newState[targetKey] = true;
      }

      return newState;
    });
  };

  const handleReset = () => {
    if (window.confirm('Tem certeza que deseja limpar todo o formulário?')) {
      setOsNumber('');
      setResponsibleName('');
      setCheckedItems({});
      setTramitacaoChecked({});
    }
  };

  const handleGenerate = async () => {
    if (!osNumber || !responsibleName) {
      alert('Por favor, preencha o número da OS e o nome do responsável.');
      return;
    }

    if (!reportRef.current) {
      alert('Erro interno: Modelo de relatório não encontrado.');
      return;
    }

    setIsGenerating(true);
    
    // Allow React to render any pending state updates before capture
    setTimeout(async () => {
      try {
        await generatePDF(reportRef.current!, osNumber);
      } catch (error) {
        console.error(error);
        alert('Erro ao gerar PDF. Tente novamente.');
      } finally {
        setIsGenerating(false);
      }
    }, 100);
  };

  const currentDate = new Date().toLocaleDateString('pt-BR');
  const currentTime = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 pb-20 font-sans">
      
      {/* Hidden Report Container for HTML2Canvas */}
      {/* We use 'absolute' and top-0 to ensure it renders in the DOM tree but is hidden */}
      {/* We DO NOT use display:none because html2canvas needs it rendered */}
      <div className="absolute top-0 left-0 w-0 h-0 overflow-hidden">
        <div className="fixed left-[-9999px] top-0">
           <PDFReport 
              ref={reportRef} 
              data={{
                osNumber,
                responsibleName,
                checkedItems,
                tramitacaoChecked,
                timestamp: `${currentDate} ${currentTime}`
              }}
           />
        </div>
      </div>

      {/* Header */}
      <header className="bg-gradient-to-r from-slate-900 to-slate-800 text-white shadow-lg sticky top-0 z-20">
        <div className="max-w-4xl mx-auto px-4 py-6 flex items-center gap-4">
          <div className="bg-white/10 p-2 rounded-lg backdrop-blur-sm">
            <ClipboardCheck size={32} />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">CHECKLIST DE PRODUÇÃO SEPIND</h1>
            <p className="text-slate-300 text-sm">SEGRAF - SECRETARIA DE EDITORAÇÃO E PUBLICAÇÕES DO SENADO FEDERAL - <span className="font-bold">Versão 1.1 (30-11-25)</span></p>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8 space-y-6">
        
        {/* Input Card */}
        <section className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Ordem de Serviço Nº</label>
              <div className="relative">
                <Hash className="absolute left-3 top-3 text-slate-400" size={18} />
                <input
                  type="text"
                  value={osNumber}
                  onChange={(e) => setOsNumber(e.target.value)}
                  placeholder="Ex: 2025/001"
                  className="w-full pl-10 p-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none font-semibold text-lg"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Operador Responsável</label>
              <div className="relative">
                <User className="absolute left-3 top-3 text-slate-400" size={18} />
                <input
                  type="text"
                  value={responsibleName}
                  onChange={(e) => setResponsibleName(e.target.value)}
                  placeholder="Nome completo"
                  className="w-full pl-10 p-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                />
              </div>
            </div>
          </div>

          <div className="bg-slate-50 rounded-lg p-4 grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm border border-slate-200">
             <div><span className="text-slate-500 font-medium">OS:</span> <span className="font-bold block sm:inline">{osNumber || '---'}</span></div>
             <div><span className="text-slate-500 font-medium">Op:</span> <span className="font-bold block sm:inline">{responsibleName || '---'}</span></div>
             <div><span className="text-slate-500 font-medium">Data:</span> <span className="font-bold block sm:inline">{currentDate}</span></div>
             <div><span className="text-slate-500 font-medium">Hora:</span> <span className="font-bold block sm:inline">{currentTime}</span></div>
          </div>
        </section>

        {/* Status Badge */}
        <div className={`
          rounded-xl p-4 text-center border font-bold flex items-center justify-center gap-2 transition-all duration-300
          ${allChecked 
            ? 'bg-green-50 text-green-700 border-green-200' 
            : currentCheckedCount === 0 
              ? 'bg-red-50 text-red-700 border-red-200'
              : 'bg-orange-50 text-orange-700 border-orange-200'}
        `}>
          {allChecked ? (
            <><CheckCircle2 /> <span>PRONTO PARA LIBERAÇÃO ({currentCheckedCount}/{TOTAL_ITEMS})</span></>
          ) : currentCheckedCount === 0 ? (
            <><AlertTriangle /> <span>NENHUM ITEM VERIFICADO ({currentCheckedCount}/{TOTAL_ITEMS})</span></>
          ) : (
            <><AlertTriangle /> <span>VERIFICAÇÃO EM ANDAMENTO ({currentCheckedCount}/{TOTAL_ITEMS})</span></>
          )}
        </div>

        {/* Categories List */}
        <div className="space-y-6">
          {CHECKLIST_CATEGORIES.map((category, catIndex) => (
            <div key={catIndex} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="bg-slate-50 px-6 py-3 border-b border-slate-200">
                <h2 className="font-bold text-slate-800">{category.title}</h2>
              </div>
              <div className="p-4 space-y-2">
                {category.items.map((item, itemIndex) => (
                  <ChecklistCard
                    key={`${catIndex}-${itemIndex}`}
                    text={item}
                    isChecked={!!checkedItems[`${catIndex}-${itemIndex}`]}
                    onToggle={() => handleCheckChange(catIndex, itemIndex)}
                  />
                ))}
              </div>
            </div>
          ))}

          {/* Block 7 - Tramitação */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
             <div className="bg-slate-50 px-6 py-3 border-b border-slate-200">
                <h2 className="font-bold text-slate-800">7. Informações para a tramitação da chefia</h2>
             </div>
             <div className="p-6">
               <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                 {TRAMITACAO_COLUMNS.map((column, colIndex) => (
                   <div key={colIndex} className="bg-slate-50 rounded-lg p-3 border border-slate-200">
                     <h3 className="font-bold text-center text-sm mb-3 text-slate-700 border-b border-slate-200 pb-2">{column}</h3>
                     <div className="space-y-2">
                       {TRAMITACAO_OPTIONS.map((option, optIndex) => (
                         <ChecklistCard
                            key={`tram-${colIndex}-${optIndex}`}
                            text={option}
                            isChecked={!!tramitacaoChecked[`tram-${colIndex}-${optIndex}`]}
                            onToggle={() => handleTramitacaoChange(colIndex, optIndex)}
                            isTramitacao={true}
                         />
                       ))}
                     </div>
                   </div>
                 ))}
               </div>
             </div>
          </div>
        </div>

      </main>

      {/* Footer Actions */}
      <footer className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 p-4 shadow-lg z-30">
        <div className="max-w-4xl mx-auto flex gap-4">
          <button
            onClick={handleReset}
            className="px-6 py-3 rounded-lg border border-slate-300 text-slate-600 font-semibold hover:bg-slate-50 transition-colors flex items-center gap-2"
          >
            <RotateCcw size={20} />
            <span className="hidden sm:inline">Resetar</span>
          </button>
          
          <button
            onClick={handleGenerate}
            disabled={isGenerating}
            className={`
              flex-1 rounded-lg font-bold text-white shadow-md flex items-center justify-center gap-2 transition-all
              ${isGenerating ? 'bg-slate-400 cursor-wait' : 'bg-blue-600 hover:bg-blue-700 hover:shadow-lg'}
            `}
          >
            {isGenerating ? (
              <span className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></span>
            ) : (
              <>
                <Download size={20} />
                <span>BAIXAR RELATÓRIO PDF</span>
              </>
            )}
          </button>
        </div>
      </footer>
    </div>
  );
};

export default App;