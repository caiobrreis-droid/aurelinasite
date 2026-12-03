/*
 * Busca no navegador do visitante as matérias mais recentes da deputada no
 * SAPL da ALE-RR (a API libera CORS) e junta com o materias.json empacotado.
 * O SAPL recusa (403) requisições vindas de servidores fora do Brasil, por
 * isso a busca não passa pelo servidor do site.
 */
import type snapshot from './materias.json';

export type Dados = typeof snapshot;
type Materia = Dados['materias'][number];
type MateriaSapl = {
  id: number; tipo: number; numero: number; ano: number; data_apresentacao: string;
  ementa?: string | null; em_tramitacao?: boolean; texto_original?: string | null;
};
type AutoriaSapl = { materia: number; primeiro_autor: boolean };
type TramitacaoSapl = { materia: number; status: number; data_tramitacao: string };
type NormaSapl = { id: number; materia: number | null; __str__: string; data: string; texto_integral?: string | null };
type Pagina<T> = { pagination: { total_entries: number }; results: T[] };

const API = 'https://sapl.al.rr.leg.br/api/materia';
const AUTOR = '51';

async function pagina<T>(endpoint: string, query: Record<string, string>, raiz = API): Promise<Pagina<T>> {
  const qs = new URLSearchParams({ ...query, page_size: '100', o: '-id' });
  const res = await fetch(`${raiz}/${endpoint}/?${qs}`, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) throw new Error(`SAPL respondeu ${res.status}`);
  return res.json();
}

/** Atualiza `base` com as 100 matérias mais recentes de cada tipo. */
export async function buscarSapl(base: Dados): Promise<Dados> {
  const [projetos, indicacoes, autorias, aprovadas, viraramNorma, normas] = await Promise.all([
    pagina<MateriaSapl>('materialegislativa', { autores: AUTOR, tipo: '1' }),
    pagina<MateriaSapl>('materialegislativa', { autores: AUTOR, tipo: '3' }),
    pagina<AutoriaSapl>('autoria', { autor: AUTOR }),
    // Aprovações e leis mais recentes da Casa, cruzadas com os projetos dela
    pagina<TramitacaoSapl>('tramitacao', { status: '13' }),
    pagina<TramitacaoSapl>('tramitacao', { status: '58' }),
    pagina<NormaSapl>('normajuridica', {}, 'https://sapl.al.rr.leg.br/api/norma'),
  ]);

  const dataAprovacao = new Map<number, string>();
  for (const t of [...aprovadas.results, ...viraramNorma.results]) {
    const atual = dataAprovacao.get(t.materia);
    if (!atual || t.data_tramitacao < atual) dataAprovacao.set(t.materia, t.data_tramitacao);
  }
  const normaDaMateria = new Map(normas.results.filter((n) => n.materia).map((n) => [n.materia!, n]));

  const primeiroAutor = new Map(autorias.results.map((a) => [a.materia, a.primeiro_autor]));
  const porId = new Map<number, Materia>(base.materias.map((m) => [m.id, m]));

  for (const m of [...projetos.results, ...indicacoes.results]) {
    const antes = porId.get(m.id);
    const norma = normaDaMateria.get(m.id);
    const lei = norma
      ? { nome: norma.__str__, url: norma.texto_integral?.replace(/^http:/, 'https:') || `https://sapl.al.rr.leg.br/norma/${norma.id}` }
      : antes?.lei ?? null;
    const aprovadoEm = antes?.dataAprovacao ?? dataAprovacao.get(m.id) ?? norma?.data ?? null;
    porId.set(m.id, {
      id: m.id,
      tipo: m.tipo === 1 ? 'PL' : 'IND',
      numero: m.numero,
      ano: m.ano,
      dataApresentacao: m.data_apresentacao,
      ementa: m.ementa?.trim() || 'Ementa não informada no SAPL.',
      emTramitacao: Boolean(m.em_tramitacao),
      primeiroAutor: primeiroAutor.get(m.id) ?? porId.get(m.id)?.primeiroAutor ?? true,
      detalheUrl: `https://sapl.al.rr.leg.br/materia/${m.id}`,
      textoUrl: m.texto_original?.replace(/^http:/, 'https:') || null,
      aprovado: Boolean(antes?.aprovado || aprovadoEm || lei),
      dataAprovacao: aprovadoEm,
      lei,
    } as Materia);
  }

  const materias = [...porId.values()].sort(
    (a, b) => b.ano - a.ano || b.numero - a.numero || a.tipo.localeCompare(b.tipo),
  );

  return {
    ...base,
    generatedAt: new Date().toISOString(),
    totals: {
      total: projetos.pagination.total_entries + indicacoes.pagination.total_entries,
      projetos: projetos.pagination.total_entries,
      indicacoes: indicacoes.pagination.total_entries,
      autoriaPrincipal: materias.filter((m) => m.primeiroAutor).length,
      coautoria: materias.filter((m) => !m.primeiroAutor).length,
      aprovados: materias.filter((m) => m.aprovado).length,
    },
    materias,
  };
}
