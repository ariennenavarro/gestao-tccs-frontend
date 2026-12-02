export const STATUS = [
  { value: '0', label: 'Em Elaboração', tone: 'draft', icon: '✎' },
  { value: '1', label: 'Enviado', tone: 'sent', icon: '➜' },
  { value: '2', label: 'Aprovado', tone: 'approved', icon: '✓' },
  { value: '3', label: 'Reprovado', tone: 'rejected', icon: '✕' },
];

export const TIPOS = [
  { value: 'MONOGRAFIA', label: 'Monografia' },
  { value: 'RELATORIO_ESTAGIO', label: 'Relatório de Estágio' },
  { value: 'RELATORIO_TECNICO', label: 'Relatório Técnico' },
  { value: 'ARTIGO', label: 'Artigo' },
];

export const IDIOMAS = [
  { value: 'PT', label: 'Português' },
  { value: 'EN', label: 'Inglês' },
];

export const SEMESTRES = [
  '2020/1', '2020/2', '2021/1', '2021/2', '2022/1', '2022/2',
  '2023/1', '2023/2', '2024/1', '2024/2', '2025/1', '2025/2', '2026/1',
];

export const MAX_PDF_MB = 20;

export const statusInfo = (value) => STATUS.find((s) => s.value === String(value)) || STATUS[0];
