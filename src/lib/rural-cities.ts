// The copy and references are reviewed per municipality. Do not infer a street address or a local office.
export type RuralCity = {
  name: string;
  state: "SP" | "MG";
  slug: string;
  description: string;
  question: string;
  guidance: string;
  access: string;
  source: string;
  tool: string;
  caption: string;
  comparison: [string, string];
  diagram: "sale" | "zone" | "register" | "gate" | "use" | "road";
};

export const ruralCities: RuralCity[] = [
  {
    name: "Bragança Paulista",
    state: "SP",
    slug: "braganca-paulista",
    description: "Vai vender uma área rural em Bragança Paulista ou organizar uma herança? Compare o levantamento, a matrícula e os limites da área em negociação com a BLK.",
    question: "A negociação inclui só parte do sítio?",
    guidance: "Se o loteador apresentou um croqui, indique qual parte ele quer comprar e onde fica a entrada. A Prefeitura publica o plano diretor, o código de urbanismo e mapas de loteamentos aprovados. Esses mapas ajudam a situar a proposta. Para conferir o trecho, comparamos o croqui com a matrícula e as medidas em campo.",
    access: "Informe o bairro rural, a estrada de acesso e se a entrada é compartilhada com a área que ficará com a família.",
    source: "https://www.braganca.sp.gov.br/secretarias-municipais/planejamento/mapas-interativos",
    tool: "Mapas interativos de Bragança Paulista",
    caption: "Identifique a parte em negociação e o acesso que ficará para o restante do imóvel.",
    diagram: "sale",
    comparison: ["Imóvel da matrícula", "Trecho proposto"]
  },
  {
    name: "Caçapava",
    state: "SP",
    slug: "cacapava",
    description: "Levantamento rural em Caçapava para venda, herança e divergências de área. Veja como localizar o imóvel no mapa municipal e conferir os documentos com a BLK.",
    question: "O limite do zoneamento coincide com a divisa?",
    guidance: "O portal de geoprocessamento da Prefeitura disponibiliza o mapa de zoneamento em KML e materiais de macrozoneamento. Se uma linha do mapa atravessa a propriedade, indique qual camada consultou. A BLK compara a localização indicada com a planta e os limites levantados em campo.",
    access: "Informe a via de acesso, o lado da estrada e uma referência próxima à porteira. Se tiver um mapa, identifique o ponto onde surgiu a dúvida.",
    source: "https://cacapava.sp.gov.br/geoprocessamento-downloads",
    tool: "Arquivos de geoprocessamento de Caçapava",
    caption: "Uma linha de zoneamento pode atravessar o terreno. Confira separadamente o perímetro da matrícula.",
    diagram: "zone",
    comparison: ["Perímetro do imóvel", "Linha de zoneamento"]
  },
  {
    name: "Taubaté",
    state: "SP",
    slug: "taubate",
    description: "Regularização de imóvel rural em Taubaté. A BLK compara medidas, plantas e documentos para apoiar venda ou herança. Saiba quando indicar a ficha cadastral.",
    question: "A ficha cadastral e a matrícula descrevem a mesma área?",
    guidance: "O portal SEPLAN na Mão reúne o mapa de zoneamento e a consulta à ficha cadastral do imóvel. Se houver ficha disponível, veja a qual área ela se refere. Uma diferença pode envolver só o trecho cadastrado. Para investigar, a BLK compara as referências com a planta e a matrícula.",
    access: "Indique a estrada, a entrada usada hoje e, se souber, o nome pelo qual a propriedade aparece no cadastro municipal.",
    source: "https://taubate.sp.gov.br/seplan-na-mao",
    tool: "SEPLAN na Mão de Taubaté",
    caption: "Localize a área da ficha cadastral antes de comparar suas medidas com as da matrícula.",
    diagram: "register",
    comparison: ["Área da matrícula", "Trecho cadastrado"]
  },
  {
    name: "Pindamonhangaba",
    state: "SP",
    slug: "pindamonhangaba",
    description: "Vai regularizar um imóvel rural em Pindamonhangaba? Localize o bairro e o acesso pelo GeoPinda. A BLK confere os limites e a documentação da área.",
    question: "O nome do bairro mudou desde a escritura?",
    guidance: "O GeoPinda mostra os limites de bairros e o zoneamento rural e urbano. Se a família usa outro nome para o local, guarde as duas referências. Podemos comparar a descrição antiga, o acesso atual e os imóveis vizinhos para planejar a identificação das divisas.",
    access: "Confirme a estrada e o trecho final até a porteira. Se a entrada estiver em outro bairro, avise antes da visita para verificarmos o deslocamento.",
    source: "https://www.pindamonhangaba.sp.gov.br/noticias/obras-e-planejamento/pindamonhangaba-lanca-ferramenta-geopinda",
    tool: "Conheça o GeoPinda no site da Prefeitura",
    caption: "Marque o acesso usado pela família, mesmo quando o bairro indicado no mapa é outro.",
    diagram: "gate",
    comparison: ["Área descrita", "Entrada atual"]
  },
  {
    name: "Atibaia",
    state: "SP",
    slug: "atibaia",
    description: "Apoio técnico em Atibaia para venda de área rural, herança e fração ideal. Confira o trecho negociado e os documentos com a BLK antes de definir o levantamento.",
    question: "O comprador pretende dar outro uso à área?",
    guidance: "A Prefeitura orienta sobre consulta de viabilidade e certidão de uso e ocupação do solo. Se a negociação depender de um uso futuro, informe qual é a atividade e se ela envolve todo o imóvel. A BLK identifica o trecho a levantar. A Prefeitura pode orientar sobre a consulta aplicável.",
    access: "Indique o bairro e o acesso previsto para a área negociada. Avise se ele difere da entrada atual da propriedade.",
    source: "https://www.atibaia.sp.gov.br/uso-do-solo",
    tool: "Orientações sobre uso do solo de Atibaia",
    caption: "Distinga a área considerada pelo comprador do perímetro da propriedade inteira.",
    diagram: "use",
    comparison: ["Propriedade inteira", "Área de interesse"]
  },
  {
    name: "Extrema",
    state: "MG",
    slug: "extrema",
    description: "Levantamento e documentação rural em Extrema, MG. Veja como identificar a estrada e os limites do imóvel para tratar de venda, herança ou fração ideal com a BLK.",
    question: "A porteira fica em uma via com outro nome?",
    guidance: "A Prefeitura disponibiliza mapas de bairros, nomes de ruas e loteamentos. Se a matrícula indica uma estrada antiga, compare a descrição com a via usada hoje. Ao negociar uma área próxima a um loteamento, identifique também o trecho de divisa que o comprador quer conferir.",
    access: "Confirme que o imóvel fica em Extrema, MG, e indique o município de entrada, a via e uma referência da porteira. Isso ajuda a planejar o acesso na divisa entre estados.",
    source: "https://extrema.mg.gov.br/secretarias/obras/mapas-de-extrema",
    tool: "Mapas de Extrema da Secretaria de Obras",
    caption: "Identifique a porteira e a via de entrada para localizar o imóvel descrito nos documentos.",
    diagram: "road",
    comparison: ["Área descrita", "Acesso pela via atual"]
  }
];

export const cityPath = (city: RuralCity) => `/regularizacao-rural/${city.slug}/`;
