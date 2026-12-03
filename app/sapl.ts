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
type Pagina<T> = { pagination: { total_entries: number }; results: T[] };

const API = 'https://sapl.al.rr.leg.br/api/materia';
const AUTOR = '51';

async function pagina<T>(endpoint: string, query: Record<string, string>): Promise<Pagina<T>> {
  const qs = new URLSearchParams({ ...query, page_size: '100', o: '-id' });
  const res = await fetch(`${API}/${endpoint}/?${qs}`, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) throw new Error(`SAPL respondeu ${res.status}`);
  return res.json();
}

/** Atualiza `base` com as 100 matérias mais recentes de cada tipo. */
export async function buscarSapl(base: Dados): Promise<Dados> {
  const [projetos, indicacoes, autorias] = await Promise.all([
    pagina<MateriaSapl>('materialegislativa', { autores: AUTOR, tipo: '1' }),
    pagina<MateriaSapl>('materialegislativa', { autores: AUTOR, tipo: '3' }),
    pagina<AutoriaSapl>('autoria', { autor: AUTOR }),
  ]);

  const primeiroAutor = new Map(autorias.results.map((a) => [a.materia, a.primeiro_autor]));
  const porId = new Map<number, Materia>(base.materias.map((m) => [m.id, m]));

  for (const m of [...projetos.results, ...indicacoes.results]) {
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
    },
    materias,
  };
}
