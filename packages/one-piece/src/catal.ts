/* Listas do livro mais as que o jogador criou. */
import { CAMS, CODS, DEFS, INDS, JUST, TREI } from './dados';
import { CAM2, COD2, DEF2, IND2, TRE2 } from './banco1';
import type { Ck, Cx, S } from './calc';
export interface Ct {
  k: string;
  n: string;
  c: string;
  x: string;
  m?: 1;
  tg?: string;
}
export const ROT: Record<
  Exclude<Ck, 'loja'>,
  { t: string; um: string; f?: 1; i: string; vz: string; pg: string; q: string }
> = {
  ind: {
    t: 'Individualidades',
    um: 'individualidade',
    f: 1,
    i: 'sprint',
    vz: 'O que só você tem de bom.',
    pg: 'Páginas 159 a 163',
    q: 'De 1 a 3, com a mesma quantidade de defeitos.',
  },
  def: {
    t: 'Defeitos',
    um: 'defeito',
    i: 'broken-heart',
    vz: 'Ninguém é perfeito.',
    pg: 'Páginas 164 a 167',
    q: 'A mesma quantidade das individualidades.',
  },
  cod: {
    t: 'Código de honra',
    um: 'código',
    i: 'scales',
    vz: 'Sem código. É opcional.',
    pg: 'Página 168',
    q: 'Seguir ou quebrar o código muda o seu XP no fim da sessão.',
  },
  cam: {
    t: 'Caminho',
    um: 'caminho',
    i: 'compass',
    vz: 'Como você pretende chegar lá?',
    pg: 'Página 158',
    q: 'O jeito de correr atrás do sonho.',
  },
  tre: {
    t: 'Treinamentos',
    um: 'treinamento',
    i: 'weight-lifting-up',
    vz: 'Nenhum ainda.',
    pg: 'Páginas 169 a 178',
    q: 'Até 5 gerais, e quantos com arma você quiser.',
  },
  jus: {
    t: 'Justiça',
    um: 'justiça',
    f: 1,
    i: 'anchor',
    vz: 'O que é certo, para você?',
    pg: 'Regra da casa',
    q: 'Só para quem veste o uniforme.',
  },
};
const J2: Record<string, string> = {
  'Justiça Absoluta':
    'O mal se arranca pela raiz, mesmo quando dói em inocente. Você cumpre a ordem difícil sem piscar e desconfia de quem hesita.',
  'Justiça Humana':
    'Regra existe por causa das pessoas. Se a lei fere quem devia proteger, você olha para o lado, ou quebra a lei.',
  'Justiça Paciente':
    'Pressa só faz vítima. Você espera, observa e prende na hora certa, mesmo que te chamem de preguiçoso.',
  'Justiça sem Nome': 'Faz o certo e não assina. Promoção e medalha te incomodam.',
  'Justiça da Dívida':
    'Alguém te salvou um dia, e agora é a sua vez. Você se joga na frente de qualquer civil.',
  'Justiça do Porto':
    'A sua cidade vem primeiro. O resto do mundo é política, e política não te convence.',
  'Justiça Cansada': 'Já viu o suficiente para duvidar. Cumpre o dever, mas pergunta o motivo.',
};
export const lista = (s: S, k: Exclude<Ck, 'loja'>): Ct[] => {
  const m: Ct[] = s.cri[k].map((q) => ({
      k: q[0],
      n: q[0],
      c: k === 'tre' ? `${q[3] || 30} dias, ${(q[2] || 5000).toLocaleString('pt-BR')} XP` : q[1],
      x: q[1],
      m: 1 as const,
    })),
    b: Ct[] =
      k === 'ind'
        ? INDS.map(([n, c]) => ({ k: n, n, c, x: IND2[n] ?? c }))
        : k === 'def'
          ? DEFS.map((n) => ({ k: n, n, c: '', x: DEF2[n] ?? '' }))
          : k === 'cod'
            ? CODS.map(([n, c]) => ({ k: n, n, c, x: COD2[n] ?? c }))
            : k === 'cam'
              ? CAMS.map(([q, n, c]) => ({ k: q, n, c, x: CAM2[q] ?? c }))
              : k === 'jus'
                ? JUST.map(([n, c]) => ({ k: n, n, c, x: J2[n] ?? c }))
                : TREI.map(([n, d, xp, t, r]) => ({
                    k: n,
                    n,
                    c: `${d} dias, ${xp.toLocaleString('pt-BR')} XP${t ? ', com tutor' : ''}. Pede ${r}`,
                    x: TRE2[n]?.[2] ?? '',
                    tg: TRE2[n]?.[0] ?? 'g',
                  }));
  return [
    ...m,
    ...b.sort((a, z) => (k === 'cam' || k === 'jus' ? 0 : a.n.localeCompare(z.n, 'pt'))),
  ];
};
export const acheC = (s: S, k: Exclude<Ck, 'loja'>, q: string): Ct | undefined =>
  lista(s, k).find((c) => c.k === q);
export const tem1 = (s: S, k: Exclude<Ck, 'loja'>): string[] =>
  k === 'ind' || k === 'def' || k === 'tre' ? s[k] : s[k] ? [s[k]] : [];
export const custoT = (s: S, n: string): { d: number; xp: number; tu: boolean; g: boolean } => {
  const t = TREI.find((q) => q[0] === n),
    c = s.cri.tre.find((q) => q[0] === n);
  return t
    ? { d: t[1], xp: t[2], tu: !!t[3], g: TRE2[n]?.[0] !== 'a' }
    : { d: c?.[3] || 30, xp: c?.[2] ?? 5000, tu: false, g: true };
};
export const novo = (s: S, k: Ck, c: Cx, era?: string): S => ({
  ...s,
  cri: {
    ...s.cri,
    [k]: [
      [c[0], c[1], c[2] ?? 0, c[3] ?? 0] as Cx,
      ...s.cri[k].filter((q) => q[0] !== c[0] && q[0] !== era),
    ],
  },
});
