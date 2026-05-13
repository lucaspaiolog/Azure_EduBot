// ============================================================
//  data/universidade.js
//  Dados simulados da universidade (substituir por banco real)
// ============================================================

const alunos = {
  "12345": {
    nome: "Ana Silva",
    curso: "Engenharia de Software",
    periodo: 5,
    ra: "12345",
    email: "ana.silva@uni.edu.br",
    situacao: "Matriculado",
    disciplinas: ["Cálculo II", "Estrutura de Dados", "Engenharia de Software", "Banco de Dados"],
  },
  "67890": {
    nome: "Pedro Souza",
    curso: "Ciência da Computação",
    periodo: 3,
    ra: "67890",
    email: "pedro.souza@uni.edu.br",
    situacao: "Matriculado",
    disciplinas: ["Cálculo I", "Programação Orientada a Objetos", "Matemática Discreta"],
  },
};

const horarios = {
  "Cálculo II": {
    professor: "Prof. Dr. Carlos Mendes",
    sala: "Bloco A - Sala 302",
    horario: "Terça e Quinta, 19h00 - 21h00",
    proximo_encontro: "Quinta-feira, 19h00",
  },
  "Estrutura de Dados": {
    professor: "Prof. Dra. Marina Costa",
    sala: "Bloco B - Lab 104",
    horario: "Segunda e Quarta, 18h30 - 20h30",
    proximo_encontro: "Segunda-feira, 18h30",
  },
  "Engenharia de Software": {
    professor: "Prof. Dr. Roberto Lima",
    sala: "Bloco C - Sala 201",
    horario: "Sexta, 18h00 - 22h00",
    proximo_encontro: "Sexta-feira, 18h00",
  },
  "Banco de Dados": {
    professor: "Prof. Dra. Juliana Ferreira",
    sala: "Bloco B - Lab 106",
    horario: "Terça e Quinta, 21h00 - 23h00",
    proximo_encontro: "Terça-feira, 21h00",
  },
  "Cálculo I": {
    professor: "Prof. Dr. Carlos Mendes",
    sala: "Bloco A - Sala 301",
    horario: "Segunda e Quarta, 19h00 - 21h00",
    proximo_encontro: "Segunda-feira, 19h00",
  },
  "Programação Orientada a Objetos": {
    professor: "Prof. Dr. Lucas Martins",
    sala: "Bloco B - Lab 102",
    horario: "Terça e Quinta, 18h00 - 20h00",
    proximo_encontro: "Terça-feira, 18h00",
  },
  "Matemática Discreta": {
    professor: "Prof. Dra. Sandra Oliveira",
    sala: "Bloco A - Sala 205",
    horario: "Quarta e Sexta, 20h00 - 22h00",
    proximo_encontro: "Quarta-feira, 20h00",
  },
};

const provas = {
  "Cálculo II": {
    data: "28/05/2025",
    horario: "19h00",
    sala: "Bloco A - Sala 302",
    conteudo: "Integrais definidas, Teorema Fundamental do Cálculo e Aplicações",
  },
  "Estrutura de Dados": {
    data: "30/05/2025",
    horario: "18h30",
    sala: "Bloco B - Lab 104",
    conteudo: "Listas encadeadas, Pilhas, Filas e Árvores Binárias",
  },
  "Engenharia de Software": {
    data: "06/06/2025",
    horario: "18h00",
    sala: "Bloco C - Sala 201",
    conteudo: "UML, Padrões de Projeto e Metodologias Ágeis",
  },
  "Banco de Dados": {
    data: "05/06/2025",
    horario: "21h00",
    sala: "Bloco B - Lab 106",
    conteudo: "Normalização, SQL avançado e Transações",
  },
  "Cálculo I": {
    data: "29/05/2025",
    horario: "19h00",
    sala: "Bloco A - Sala 301",
    conteudo: "Limites, Derivadas e Regras de Derivação",
  },
  "Programação Orientada a Objetos": {
    data: "02/06/2025",
    horario: "18h00",
    sala: "Bloco B - Lab 102",
    conteudo: "Herança, Polimorfismo, Interfaces e Coleções",
  },
  "Matemática Discreta": {
    data: "04/06/2025",
    horario: "20h00",
    sala: "Bloco A - Sala 205",
    conteudo: "Lógica Proposicional, Conjuntos, Grafos e Combinatória",
  },
};

const faq = [
  {
    pergunta: "Como solicitar declaração de matrícula?",
    resposta:
      "Acesse o Portal do Aluno → Documentos → Declaração de Matrícula. O documento é gerado automaticamente em PDF. Se preferir, o EduBot também pode gerar para você — basta digitar **'declaração de matrícula'**.",
  },
  {
    pergunta: "Como solicitar histórico escolar?",
    resposta:
      "O histórico escolar está disponível no Portal do Aluno → Documentos → Histórico Escolar. Para versão impressa e autenticada, compareça à Secretaria com documento de identidade.",
  },
  {
    pergunta: "Qual o prazo para trancamento de disciplina?",
    resposta:
      "O prazo para trancamento de disciplina é até a 4ª semana letiva. Acesse o Portal do Aluno → Matrícula → Trancamento, ou compareça à Secretaria.",
  },
  {
    pergunta: "Como solicitar revisão de prova?",
    resposta:
      "A solicitação de revisão deve ser feita em até **5 dias úteis** após a divulgação das notas, pelo Portal do Aluno → Notas → Solicitar Revisão, ou diretamente com o professor.",
  },
  {
    pergunta: "Onde fica a secretaria?",
    resposta:
      "A Secretaria Acadêmica fica no **Bloco Administrativo, térreo**. Horário de atendimento: Segunda a Sexta, das 8h às 12h e das 13h às 18h. Sábados das 8h às 12h.",
  },
  {
    pergunta: "Como emitir boleto de mensalidade?",
    resposta:
      "Acesse o Portal do Aluno → Financeiro → Emitir Boleto. Você pode pagar em qualquer banco até a data de vencimento. Dúvidas, entre em contato com o setor financeiro pelo ramal 1234.",
  },
];

const eventos = [
  {
    titulo: "Semana da Computação",
    data: "15 a 19/05/2025",
    local: "Auditório Central",
    descricao: "Palestras, workshops e hackathon com empresas parceiras. Inscrições abertas!",
  },
  {
    titulo: "Processo Seletivo de Bolsas IC",
    data: "Inscrições até 31/05/2025",
    local: "Portal do Aluno",
    descricao: "Iniciação Científica com bolsas de R$500/mês. Necessário CR ≥ 7.0.",
  },
  {
    titulo: "Feira de Estágios",
    data: "10/06/2025",
    local: "Bloco D - Ginásio",
    descricao: "Mais de 30 empresas de tecnologia presentes. Traga seu currículo!",
  },
];

module.exports = { alunos, horarios, provas, faq, eventos };
