export const primaryCtaLabel = "Falar com especialista";

export const situations = [
  {
    id: "venda",
    title: "Venda ou negociação com loteador",
    optionLabel: "Venda ou acordo com loteador",
    copy: "O comprador quer a área toda ou só uma parte? Comparamos a área em negociação com o levantamento e os documentos do imóvel para esclarecer o que está incluído."
  },
  {
    id: "heranca",
    title: "Herança ou fração ideal",
    copy: "Se a família usa partes diferentes da mesma propriedade, identificamos essas áreas e conferimos os documentos. A possibilidade de divisão depende da análise do caso."
  },
  {
    id: "divergencia",
    title: "Diferenças entre a área e os documentos",
    optionLabel: "Área diferente do documento",
    copy: "A cerca, a planta e a matrícula indicam limites diferentes? Localizamos as divergências para definir o que precisa de conferência em campo."
  }
];

export const technicalWork = [
  {
    title: "Levantamento da área",
    copy: "Usamos mapeamento com drone e medições em campo. Escolhemos o método e os pontos de controle conforme o terreno e a finalidade do levantamento."
  },
  {
    title: "Conferência dos documentos",
    copy: "Comparamos o perímetro medido com a matrícula e as plantas disponíveis. Identificamos diferenças de área, limites e confrontações."
  },
  {
    title: "Peças técnicas",
    copy: "Preparamos a planta, o memorial descritivo e as demais peças previstas na proposta para os profissionais envolvidos no processo."
  }
];

export const processSteps = [
  ["Conversa inicial", "Você informa onde fica o imóvel e o que precisa resolver. Essa conversa é breve e gratuita."],
  ["Proposta para o caso", "Definimos o escopo, as entregas, o valor e o prazo do trabalho técnico."],
  ["Levantamento e documentação", "Depois da contratação, a BLK mede a área, confere os documentos e prepara as peças combinadas."],
  ["Próximas etapas", "O parceiro responsável pelo caso conduz as etapas jurídicas e de cartório aplicáveis."]
];

export const questions = [
  ["A conversa inicial tem custo?", "Não. A primeira conversa é breve e gratuita, para entender a situação e preparar uma proposta. A análise detalhada de documentos, o levantamento em campo e o parecer técnico escrito fazem parte do trabalho contratado."],
  ["Preciso reunir todos os documentos antes de entrar em contato?", "Não. Comece pelo município onde fica o imóvel e pelo que precisa resolver. A partir disso, indicamos as informações necessárias para preparar a proposta."],
  ["Qual é o prazo e como é definido o valor?", "O prazo e o valor dependem do imóvel, do acesso, dos documentos disponíveis e das entregas necessárias. A proposta detalha o serviço e o prazo do trabalho técnico."],
  ["A BLK também faz o trabalho de cartório?", "A BLK faz o levantamento e o trabalho técnico. As etapas jurídicas e de cartório ficam com o parceiro responsável pelo caso."],
  ["O levantamento permite separar uma fração ideal?", "A possibilidade de divisão precisa ser avaliada em cada caso. O levantamento e a análise dos documentos apoiam essa avaliação. A medição, por si só, não garante a divisão."],
  ["A BLK atende onde fica meu imóvel?", "A BLK tem base em São José dos Campos, SP. Informe o município, o bairro rural ou uma referência de acesso para confirmarmos o atendimento."]
];

export const finalContact = {
  title: "Converse com a BLK sobre o seu imóvel",
  supportCopy: "Conte onde fica o imóvel e o que precisa resolver. A conversa inicial é gratuita e serve para preparar uma proposta para o seu caso.",
  location: {
    label: "Município do imóvel (opcional)",
    placeholder: "Ex.: Bragança Paulista, SP",
    maxLength: 300
  },
  objectives: [
    ...situations.map(({ title, optionLabel }) => ({ label: optionLabel ?? title, value: title })),
    { label: "Preciso de orientação", value: "Ainda não sei, preciso de orientação" }
  ]
};
