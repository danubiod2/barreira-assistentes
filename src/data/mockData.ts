// Dados mockados para o sistema
export const mockData = {
  clientes: [
    {
      id: '1',
      nome: 'João Silva',
      empresa: 'TechSoluções Ltda',
      email: 'joao@techsolucoes.com',
      telefone: '(11) 98765-4321',
      cnpj: '12.345.678/0001-90',
      status: 'Ativo',
      regime: 'Lucro Real',
      ultimoContato: '2025-11-04',
      proximaReuniao: '2025-11-08',
      valorContrato: 2500,
      pendencias: 0,
      score: 95
    },
    {
      id: '2',
      nome: 'Maria Santos',
      empresa: 'Comércio ABC ME',
      email: 'maria@comercioabc.com',
      telefone: '(11) 91234-5678',
      cnpj: '98.765.432/0001-10',
      status: 'Ativo',
      regime: 'Simples',
      ultimoContato: '2025-11-02',
      proximaReuniao: '2025-11-12',
      valorContrato: 800,
      pendencias: 1,
      score: 78
    }
  ],
  
  financeiro: {
    receitaMensal: 847500,
    despesasMensais: 580000,
    lucroMensal: 267500,
    clientesAtivos: 156,
    pendenciasFiscais: 23,
    taxaResolucao: 94.2
  },

  transacoesBancarias: [
    {
      id: '1',
      data: '2025-11-04',
      descricao: 'Venda - TechSoluções LTDA',
      valor: 15000.00,
      tipo: 'Receita',
      status: 'Conciliada',
      confianca: 95,
      correspondencia: 'Receita Bruta - Faturamento'
    }
  ]
};