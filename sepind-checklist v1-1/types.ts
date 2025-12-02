
export interface Category {
  title: string;
  items: string[];
}

export interface ReportData {
  osNumber: string;
  responsibleName: string;
  checkedItems: { [key: string]: boolean };
  tramitacaoChecked: { [key: string]: boolean };
  timestamp: string;
}

export const CHECKLIST_CATEGORIES: Category[] = [
  {
    title: "1. Verificação do Arquivo",
    items: [
      "PDF verificado com perfil SEGRAF no Acrobat (texto preto não está nas 4 cores)",
      "Detalhes da OS conferidos no SIGRAF e no card do TEAMS"
    ]
  },
  {
    title: "2. Formato e Especificações",
    items: [
      "Formato final conferido (TEXTO/CAPA/OUTROS)",
      "Número de páginas verificado (múltiplo de 4 para livros)",
      "Sangrias conferidas (5mm)",
      "Cores verificadas (policromia/Preto)",
      "Elementos perto do corte verificados (segurança de 8mm)"
    ]
  },
  {
    title: "3. Capa e Lombada",
    items: [
      "Medida da lombada conferida (capas com lombada quadrada)"
    ]
  },
  {
    title: "4. Papel e Materiais",
    items: [
      "Disponibilidade em estoque do papel verificada"
    ]
  },
  {
    title: "5. Imposição e Produção",
    items: [
      "Cálculos de imposição realizados (pinças, lapys, aberturas, direção das páginas)",
      "Número de cadernos e dobras definidos (melhor aproveitamento)",
      "Sequência dos cadernos e intercalações indicadas nas observações"
    ]
  },
  {
    title: "6. Verificação Final",
    items: [
      "Cálculos de papel e detalhes da programação repassados",
      "Já foram geradas as chapas da sua programação? (trabalhos para a SEIMOF)"
    ]
  }
];

export const TRAMITACAO_COLUMNS = ["Texto", "Capa", "Outros"];
export const TRAMITACAO_OPTIONS = ["Direto para SEIMPRESS", "Seguir para montagem", "Direto para o SEACAB", "Não se aplica"];

export const TOTAL_ITEMS = CHECKLIST_CATEGORIES.reduce((acc, cat) => acc + cat.items.length, 0) + 1;
