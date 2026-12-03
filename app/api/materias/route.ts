/*
 * Matérias da deputada direto do SAPL da ALE-RR, com cache em memória.
 * O site usa o materias.json empacotado como reserva se o SAPL estiver fora.
 */
import snapshot from '../../materias.json';

const API = 'https://sapl.al.rr.leg.br/api/materia';
const AUTOR = '51';
const TTL_MS = 10 * 60 * 1000; // 10 minutos

type Dados = typeof snapshot;
type Pagina = { pagination: { total_pages: number }; results: any[] };

let cache: { dados: Dados; em: number } | null = null;
let emAndamento: Promise<Dados> | null = null;

async function getJson(url: string): Promise<Pagina> {
  const res = await fetch(url, {
    headers: { Accept: 'application/json', 'User-Agent': 'aurelina-site/1.0' },
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) throw new Error(`SAPL respondeu ${res.status} para ${url}`);
  return res.json();
}

async function buscarTudo(endpoint: string, query: Record<string, string>) {
  const base = `${API}/${endpoint}/?${new URLSearchParams({ ...query, page_size: '100' })}`;
  const primeira = await getJson(base);
  const resto = await Promise.all(
    Array.from({ length: Math.max(0, primeira.pagination.total_pages - 1) }, (_, i) => getJson(`${base}&page=${i + 2}`)),
  );
  return [primeira, ...resto].flatMap((p) => p.results);
}

async function buscarSapl(): Promise<Dados> {
  const [projetos, indicacoes, autorias] = await Promise.all([
    buscarTudo('materialegislativa', { autores: AUTOR, tipo: '1' }),
    buscarTudo('materialegislativa', { autores: AUTOR, tipo: '3' }),
    buscarTudo('autoria', { autor: AUTOR }),
  ]);

  const primeiroAutor = new Map(autorias.map((a) => [a.materia, a.primeiro_autor]));

  const materias = [...projetos, ...indicacoes]
    .map((m) => ({
      id: m.id,
      tipo: m.tipo === 1 ? 'PL' : 'IND',
      numero: m.numero,
      ano: m.ano,
      dataApresentacao: m.data_apresentacao,
      ementa: m.ementa?.trim() || 'Ementa não informada no SAPL.',
      emTramitacao: Boolean(m.em_tramitacao),
      primeiroAutor: primeiroAutor.get(m.id) ?? true,
      detalheUrl: `https://sapl.al.rr.leg.br/materia/${m.id}`,
      textoUrl: m.texto_original?.replace(/^http:/, 'https:') || null,
    }))
    .sort((a, b) => b.ano - a.ano || b.numero - a.numero || a.tipo.localeCompare(b.tipo));

  return {
    generatedAt: new Date().toISOString(),
    source: snapshot.source,
    totals: {
      total: materias.length,
      projetos: projetos.length,
      indicacoes: indicacoes.length,
      autoriaPrincipal: materias.filter((m) => m.primeiroAutor).length,
      coautoria: materias.filter((m) => !m.primeiroAutor).length,
    },
    materias,
  } as Dados;
}

function atualizar() {
  emAndamento ??= buscarSapl()
    .then((dados) => {
      cache = { dados, em: Date.now() };
      return dados;
    })
    .finally(() => { emAndamento = null; });
  return emAndamento;
}

export async function GET() {
  let dados: Dados;
  if (cache && Date.now() - cache.em < TTL_MS) {
    dados = cache.dados;
  } else if (cache) {
    // Serve o que já tem e atualiza em segundo plano
    atualizar().catch((e) => console.error('[sapl]', e));
    dados = cache.dados;
  } else {
    try {
      dados = await atualizar();
    } catch (e) {
      console.error('[sapl]', e);
      dados = snapshot;
    }
  }

  return Response.json(dados, {
    headers: { 'Cache-Control': 'public, max-age=60, stale-while-revalidate=600' },
  });
}
