/* Dados soltos, regras e aparência. */
import { Simbolos } from './simb';
import { MODS, Mini, modelo } from './modelos';
import { useState } from 'react';
import { COND, CUSTO, ESTILOS, EXA, GRAUS, HAKI, PROFS, RACAS, TREI } from './dados';
import { BlocoEst, BlocoRaca, LivroTec, TabEsts, TabRacas } from './Blocos';
import { TabOf, TabXp } from './Pessoa';
import { CODXP, TRE2 } from './banco1';
import { log, rola, stepP, vazia } from './calc';
import { TIPOS } from './fruta';
import { Busca, Ctx, Esc, Fd, IB, Mod, Pn, Tg, Tx, hit, useApp, type Cfg } from './ui';
import { Fundo } from './arte';
import { Dds } from './Jogo';
import { CENAS, CLIM, FBS, FTS, NC, TEMAS, acha, cores, sorte, type Tm } from './temas';
import { askText } from './askDialog';
import { larga, pick } from './arq';
import { som } from './som';
import { rolaE } from './rolar';
export function Dados() {
  const { s, up } = useApp(),
    [e, setE] = useState(''),
    [u, setU] = useState<{ v: number[]; t: string; tt: number; g: number; n: number } | null>(null),
    go = async (t: string) => {
      if (!rola(t).l.length) return;
      const r = await rolaE('Dados', t);
      if (!r) return;
      som('dado');
      setU({ v: r.l, t, tt: r.v, g: (u?.g ?? 0) + 1, n: r.n });
      up('rolar', (x) => log(x, t, r.l.slice(0, 20).join(', '), String(r.v)));
    };
  return (
    <div className="g2">
      <div className="grid gap-6">
        <Pn t="Rolar solto">
          {u && (
            <div className="rsl">
              <Dds
                l={u.v.map((v) => ({ n: u.n, v }))}
                g={u.g}
                v={s.dk.vel}
                s={u.v.length > 8 ? 54 : u.v.length > 3 ? 72 : 120}
              />
              <p className="gd2" role="status">
                <b>{u.tt}</b> em {u.t}
              </p>
            </div>
          )}
          <div className="lin">
            {['d20', 'd4', 'd6', 'd8', 'd10', 'd12', '2d6', '4d6', '6d12', 'd100'].map((q) => (
              <button key={q} className="b" onClick={() => go(q)}>
                {q}
              </button>
            ))}
          </div>
          <form
            className="lin nw mt-3"
            onSubmit={(q) => {
              q.preventDefault();
              go(e);
            }}
          >
            <Tx aria-label="Conta" placeholder="2d12+1d6+5" v={e} on={setE} />
            <button className="b p">Rolar</button>
          </form>
        </Pn>
        <Pn t="Seus dados">
          <Esc
            l="Ritmo"
            o={
              [
                [0, 'Direto'],
                [1, 'Rápido'],
                [2, 'Normal'],
                [3, 'Suspense'],
              ] as [number, string][]
            }
            v={s.dk.vel}
            on={(vel) => up('campo dado', (x) => ({ ...x, dk: { ...x.dk, vel: vel as 2 } }))}
          />
          <div className="lin mt-4">
            <label className="crx">
              <input
                type="color"
                value={s.dk.cor ?? acha(s.tema.k).c.f}
                onChange={(q) =>
                  up('campo dado', (x) => ({ ...x, dk: { ...x.dk, cor: q.target.value } }))
                }
              />
              Cor dos dados
            </label>
            {s.dk.cor && (
              <button
                className="b s"
                onClick={() => up('dado', (x) => ({ ...x, dk: { vel: x.dk.vel } }))}
              >
                Usar a do tema
              </button>
            )}
          </div>
        </Pn>
      </div>
      <Pn
        t="Registro"
        end={
          s.reg.length > 0 && (
            <button className="b s" onClick={() => up('limpar', (x) => ({ ...x, reg: [] }))}>
              Limpar
            </button>
          )
        }
      >
        {s.reg.length ? (
          <ul className="hst">
            {s.reg.map((r) => (
              <li key={r.id} className={'t' + r.t}>
                <time>
                  {new Date(r.h).toLocaleTimeString('pt-BR', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </time>
                <span>
                  <b>{r.n}</b>
                  <small>{r.x}</small>
                </span>
                <em>{r.r}</em>
              </li>
            ))}
          </ul>
        ) : (
          <p className="vaz">Nenhum dado caiu ainda.</p>
        )}
      </Pn>
    </div>
  );
}
const RG: [string, string][] = [
  ['Testar', 'd20 + habilidade. Treinou? Some a proficiência. O mestre dá a dificuldade.'],
  ['Atacar', 'd20 + bônus contra a CR. Tirou 20, crítico: dobra os dados de dano.'],
  ['Seu turno', 'Deslocamento, uma ação, uma ação bônus e uma reação até o próximo.'],
  ['Técnicas', 'Uma do estilo e uma da fruta por turno. As de ação bônus não contam.'],
  ['Ação versátil', 'Técnica de 1º grau: entra no lugar de um dos seus ataques.'],
  ['Sobrecarga', 'Sem energia? Use mesmo assim e ganhe exaustão igual ao grau. Menos no 6º.'],
  ['Ataque combinado', 'Técnicas que permitem podem se somar com as de um aliado.'],
  ['Descanso curto', 'Uma hora. Gaste dados de vida para curar.'],
  ['Descanso longo', 'Oito horas. Vida e PU cheios, energia volta só em parte.'],
  ['Fruta no mar', 'Submergiu, enfraqueceu. Água doce também conta.'],
  ['Haki', 'Nível 12, 2 pontos por nível. O Rei, só se o mestre disser.'],
  ['Disparada', 'Troca a ação por mais um deslocamento inteiro.'],
  ['Esquivar', 'Desvantagem para quem te ataca até o seu próximo turno.'],
  ['Ajudar', 'Dá vantagem ao próximo teste ou ataque de um aliado.'],
  [
    'Preconceito',
    'Leve tira a vantagem social. Mediano dá desvantagem. Severo, desvantagem e preço alto.',
  ],
  ['Treinar', 'Dias livres, experiência e às vezes um tutor. Página 169.'],
];
export function Regras() {
  const { s } = useApp(),
    [ab, setAb] = useState('regras'),
    [q, setQ] = useState(''),
    [ve, setVe] = useState(s.est || 'atirador'),
    [vr, setVr] = useState(s.rc || 'humano'),
    [vo, setVo] = useState(s.pf && s.pf !== 'nenhuma' ? s.pf : 'navegador');
  return (
    <>
      <div className="lin">
        <div className="sgm">
          {[
            ['regras', 'Regras'],
            ['cond', 'Condições'],
            ['est', 'Estilos'],
            ['tec', 'Técnicas'],
            ['rac', 'Raças'],
            ['ofi', 'Ofícios'],
            ['xp', 'Experiência'],
            ['fru', 'Frutas e Haki'],
            ['tre', 'Treinos'],
            ['sobre', 'Sobre'],
          ].map(([k, n]) => (
            <button
              key={k}
              className={ab === k ? 'on' : ''}
              aria-pressed={ab === k}
              onClick={() => setAb(k)}
            >
              {n}
            </button>
          ))}
        </div>
        {['cond', 'tre'].includes(ab) && <Busca v={q} on={setQ} />}
      </div>
      {ab === 'regras' && (
        <>
          <div className="rgs">
            {RG.map(([n, x]) => (
              <article key={n}>
                <h3>{n}</h3>
                <p>{x}</p>
              </article>
            ))}
          </div>
          <div className="g2">
            <Pn t="Exaustão">
              <ol className="cta2">
                {EXA.slice(1).map((e, i) => (
                  <li key={e}>
                    <b>{i + 1}</b>
                    {e}
                  </li>
                ))}
              </ol>
            </Pn>
            <Pn t="Custo por grau">
              <ul className="cta2">
                {CUSTO.slice(1).map((c, i) => (
                  <li key={c}>
                    <b>{c}</b>
                    {i + 1}º grau. No estilo, chega no nível {[3, 7, 10, 13, 17, 20][i]}
                    {i < 5 && `. Na fruta, no ${[1, 5, 10, 15, 20][i]}`}
                  </li>
                ))}
              </ul>
            </Pn>
          </div>
        </>
      )}
      {ab === 'cond' && (
        <Pn t="Condições">
          <div className="crs">
            {Object.entries(COND)
              .filter(([n, v]) => hit(q, n, v[1]))
              .map(([n, v]) => (
                <p key={n}>
                  <b>{n}</b>
                  {v[0] > 0 && <i>{v[0]}</i>}
                  <span>{v[1]}</span>
                </p>
              ))}
          </div>
          <p className="di mt-3">
            O número é o custo em pontos na técnica de fruta. Páginas 246 a 249.
          </p>
        </Pn>
      )}
      {ab === 'est' && (
        <>
          <Pn t="Comparar estilos">
            <TabEsts on={s.est} />
          </Pn>
          <div className="lin">
            {ESTILOS.map((e) => (
              <button
                key={e.k}
                className={`b s${ve === e.k ? ' sel' : ''}`}
                onClick={() => setVe(e.k)}
              >
                {e.n}
              </button>
            ))}
          </div>
          <BlocoEst k={ve} nv={ve === s.est ? s.nv : 0} />
        </>
      )}
      {ab === 'tec' && (
        <Pn t="Todas as técnicas">
          <LivroTec />
        </Pn>
      )}
      {ab === 'rac' && (
        <>
          <Pn t="Comparar raças">
            <TabRacas on={s.rc} />
          </Pn>
          <div className="lin">
            {RACAS.map((r) => (
              <button
                key={r.k}
                className={`b s${vr === r.k ? ' sel' : ''}`}
                onClick={() => setVr(r.k)}
              >
                {r.n}
              </button>
            ))}
          </div>
          <BlocoRaca k={vr} />
        </>
      )}
      {ab === 'ofi' && (
        <>
          <div className="lin">
            {PROFS.filter((p) => p.k !== 'nenhuma').map((p) => (
              <button
                key={p.k}
                className={`b s${vo === p.k ? ' sel' : ''}`}
                onClick={() => setVo(p.k)}
              >
                {p.n}
              </button>
            ))}
          </div>
          <Pn t={PROFS.find((p) => p.k === vo)!.n}>
            <p className="lead mb-3">{PROFS.find((p) => p.k === vo)!.x}</p>
            <TabOf k={vo} i={vo === s.pf ? stepP(s.nv) : -1} />
          </Pn>
        </>
      )}
      {ab === 'xp' && (
        <div className="g2">
          <Pn t="Avanço de personagem">
            <TabXp />
          </Pn>
          <Pn t="Código de honra">
            <p className="mb-2">
              No fim da sessão, o mestre dá ou tira XP conforme você seguiu o seu código. Página
              168.
            </p>
            <div className="tbs">
              <table>
                <thead>
                  <tr>
                    <th>Respeitou</th>
                    <th>Ganha</th>
                  </tr>
                </thead>
                <tbody>
                  {CODXP.r.map((q) => (
                    <tr key={q[0]}>
                      <th>{q[0]}</th>
                      <td>{q[1]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="tbs mt-3">
              <table>
                <thead>
                  <tr>
                    <th>Quebrou</th>
                    <th>Perde</th>
                  </tr>
                </thead>
                <tbody>
                  {CODXP.q.map((q) => (
                    <tr key={q[0]}>
                      <th>{q[0]}</th>
                      <td>{q[1]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Pn>
        </div>
      )}
      {ab === 'fru' && (
        <>
          <div className="g2">
            {TIPOS.map((t) => (
              <Pn key={t.k} t={t.n}>
                <p className="lead">{t.x}.</p>
                <p>
                  {t.tec
                    ? 'Técnicas no nível 1, 5, 10, 15 e 20. Auxiliares no 3, 11 e 19. Paga com Pontos de Usuário, o dobro do nível.'
                    : 'Sem técnicas próprias: cinco Points. Ganha 1 de energia a mais por nível.'}
                </p>
                <p className="di">Pág. {t.pg}</p>
              </Pn>
            ))}
            <Pn t="A conta da técnica">
              <ul className="cta2">
                <li>
                  <b>1</b>1d12 em um alvo
                </li>
                <li>
                  <b>1</b>1d6 em área
                </li>
                <li>
                  <b>1</b>1d10 de cura em um, ou 1d4 em área
                </li>
                <li>
                  <b>1</b>3 m de empurrão
                </li>
                <li>
                  <b>2</b>+1 na CR
                </li>
                <li>
                  <b>4</b>Acertar sem jogada
                </li>
              </ul>
            </Pn>
          </div>
          <div className="g3">
            {HAKI.map((h) => (
              <Pn key={h.k} t={`Haki: ${h.n}`}>
                <ol className="cta2">
                  {h.t.map(([n, x], i) => (
                    <li key={n}>
                      <b>{i + 1}</b>
                      <span>
                        <strong>{n}.</strong> {x}
                      </span>
                    </li>
                  ))}
                </ol>
              </Pn>
            ))}
          </div>
          <Pn t="Graus do ofício">
            <ul className="cta2">
              {GRAUS.map(([n, v, x]) => (
                <li key={n}>
                  <b>{v}</b>
                  <span>
                    <strong>{n}.</strong> {x}
                  </span>
                </li>
              ))}
            </ul>
          </Pn>
        </>
      )}
      {ab === 'tre' && (
        <Pn t="Treinamentos">
          <div className="crs">
            {TREI.filter((z) => hit(q, z[0], z[4], TRE2[z[0]]?.[2])).map(([n, d, x, tu, r]) => (
              <p key={n}>
                <b>{n}</b>
                <i>{TRE2[n]?.[0] === 'a' ? 'arma' : 'geral'}</i>
                <span>{TRE2[n]?.[2]}</span>
                <small>
                  {d} dias, {x.toLocaleString('pt-BR')} XP{tu ? ', com tutor' : ''}. Pede {r}.
                  Página {TRE2[n]?.[1]}
                </small>
              </p>
            ))}
          </div>
        </Pn>
      )}
      {ab === 'sobre' && (
        <Pn t="Sobre">
          <div className="txt">
            <p>
              Ficha de fã, gratuita e não oficial. Sem ligação com Eiichiro Oda, Shueisha, Toei
              Animation ou qualquer dono de One Piece.
            </p>
            <p>
              As regras são do OP RPG, versão 1.4, sistema gratuito de Alexsander Silva de Araujo e
              equipe, inspirado na 5ª edição de Dungeons & Dragons. Aqui elas estão resumidas com
              outras palavras, com a página ao lado. Para jogar, tenha o Livro do Jogador. Se o
              texto dele for diferente, vale o livro.
            </p>
            <p>A primeira ideia desta ficha veio do sistema de One Piece do Tabularium.</p>
            <p>
              É regra da casa, e não do livro: a carreira na Marinha, os méritos, o soldo, as
              justiças, mudar de lado, os valores de recompensa por feito e os golpes de estilo
              criados por você. As frutas marcadas, os inimigos marcados e os geradores da mesa
              foram inventados para esta ficha. Os números dos outros inimigos vêm do livro de
              Inimigos V2, e as tabelas do escudo, do Guia do Narrador 1.1, os dois da mesma equipe.
              Três defeitos ganharam nome novo aqui.
            </p>
            <p>
              Todos os desenhos foram feitos aqui, sem arte nem logotipo do anime. Ícones de
              game-icons.net, CC BY 3.0. Letras do Google Fonts.
            </p>
          </div>
        </Pn>
      )}
    </>
  );
}
/**/
export function TemaCasa() {
  const a = useApp();
  return (
    <Ctx.Provider
      value={{
        ...a,
        s: { ...vazia(), nome: 'Abertura', tema: a.cfg.casa },
        up: (_, f) => a.setCfg((c) => ({ ...c, casa: f({ ...vazia(), tema: c.casa }).tema })),
      }}
    >
      <Tema />
    </Ctx.Provider>
  );
}
export function Tema() {
  const { s, up, cfg, setCfg, toast } = useApp(),
    cel = (o: Cfg['cel']) => setCfg((c) => ({ ...c, cel: { ...c.cel, ...o } })),
    [ab, setAb] = useState('temas'),
    t = s.tema,
    m = (o: Partial<Tm>) =>
      up('campo tema', (x) => {
        const n = { ...x.tema, ...o } as Record<string, unknown>;
        for (const k of Object.keys(n)) if (n[k] === undefined) delete n[k];
        return { ...x, tema: n as unknown as Tm };
      }),
    b = acha(t.k),
    zera = {
      c: undefined,
      cena: undefined,
      img: undefined,
      cl: undefined,
      md: undefined,
      ft: undefined,
      fb: undefined,
    },
    cart = (q: (typeof TEMAS)[0]) => {
      const c = cores({ k: q.k, nt: t.nt });
      return (
        <button
          key={q.k}
          className={b.k === q.k ? 'on' : ''}
          aria-pressed={b.k === q.k}
          onClick={() => m({ ...zera, k: q.k })}
        >
          <Fundo k={q.cena} />
          <span style={{ background: c.pb, color: c.pt, borderColor: c.ln }}>
            <b>{q.n}</b>
            <small>{q.x}</small>
            <i style={{ background: c.f }} />
            <i style={{ background: c.g }} />
          </span>
        </button>
      );
    };
  return (
    <Mod t="Aparência" w={900}>
      <div className="grid gap-4">
        <div className="sgm">
          {[
            ['temas', 'Temas'],
            ['modelo', 'Modelo'],
            ['cores', 'Cores'],
            ['simb', 'Símbolos'],
            ['fundo', 'Fundo'],
            ['letra', 'Letra'],
            ['cel', 'Celular'],
            ['meus', 'Meus'],
          ].map(([k, n]) => (
            <button key={k} className={ab === k ? 'on' : ''} onClick={() => setAb(k)}>
              {n}
            </button>
          ))}
        </div>
        {ab === 'temas' && (
          <>
            <Esc
              l="Versão noturna de qualquer tema"
              o={
                [
                  [0, 'Desligada'],
                  [1, 'Escura'],
                  [2, 'Quase preta'],
                ] as [number, string][]
              }
              v={t.nt ?? 0}
              on={(v) => m({ nt: (v || undefined) as 1 | 2 | undefined })}
            />
            <button
              className="b jsf"
              onClick={() => {
                const o = TEMAS.filter((q) => q.k !== b.k);
                m({ ...zera, k: o[Math.floor(Math.random() * o.length)].k });
              }}
            >
              Sortear um tema
            </button>
            <h3 className="sth">Bem escuros, quase pretos</h3>
            <div className="tms">{TEMAS.filter((q) => q.no === 2).map(cart)}</div>
            <h3 className="sth mt-2">Escuros, para não cansar a vista</h3>
            <div className="tms">{TEMAS.filter((q) => q.no === 1).map(cart)}</div>
            <h3 className="sth mt-2">Mudam a ficha inteira</h3>
            <div className="tms">{TEMAS.filter((q) => q.md && !q.no).map(cart)}</div>
            <h3 className="sth mt-2">Mudam a cena e as cores</h3>
            <div className="tms">{TEMAS.filter((q) => !q.md && !q.no).map(cart)}</div>
          </>
        )}
        {ab === 'modelo' && (
          <>
            <p>O desenho da ficha. Combina com qualquer tema e qualquer cor.</p>
            <div className="mds">
              {MODS.map(([k, n, x]) => (
                <button
                  key={k}
                  className={modelo(t) === k ? 'on' : ''}
                  aria-pressed={modelo(t) === k}
                  onClick={() => m({ md: k })}
                >
                  <Mini m={k} />
                  <b>{n}</b>
                  <small>{x}</small>
                </button>
              ))}
            </div>
          </>
        )}
        {ab === 'cores' && (
          <>
            <div className="cors">
              {NC.map(([k, n]) => (
                <label key={k} className="crx">
                  <input
                    type="color"
                    value={t.c?.[k] ?? b.c[k]}
                    onChange={(e) => m({ c: { ...t.c, [k]: e.target.value } })}
                  />
                  {n}
                </label>
              ))}
            </div>
            <div className="lin">
              <button className="b p" onClick={() => m({ c: sorte() })}>
                Sortear cores
              </button>
              {t.c && (
                <button className="b" onClick={() => m({ c: undefined })}>
                  Voltar às do tema
                </button>
              )}
            </div>
            <p className="di">Se uma cor deixar a letra difícil de ler, a ficha corrige sozinha.</p>
          </>
        )}
        {ab === 'simb' && <Simbolos />}
        {ab === 'fundo' && (
          <>
            <Esc
              l="Cena"
              o={CENAS}
              v={t.img ? '' : (t.cena ?? b.cena)}
              on={(cena) => m({ cena, img: undefined })}
            />
            <button
              className="b jsf"
              onClick={async () => {
                const f = await pick('image/*');
                if (!f) return;
                try {
                  m({ img: await larga(f) });
                } catch (e) {
                  toast((e as Error).message);
                }
              }}
            >
              {t.img ? 'Trocar a imagem de fundo' : 'Usar uma imagem minha'}
            </button>
            <Esc l="No ar" o={CLIM} v={t.cl ?? b.cl} on={(cl) => m({ cl })} />
            <Tg
              l="Telas cheias nos momentos importantes"
              v={!t.st}
              on={(v) => m({ st: v ? undefined : 1 })}
            />
            <Tg
              l="Fundo parado"
              x="Ondas e navio sem balanço"
              v={!!t.par}
              on={(v) => m({ par: v ? 1 : undefined })}
            />
          </>
        )}
        {ab === 'letra' && (
          <>
            <Esc
              l="Letra dos títulos"
              o={
                [['', 'A do lado'], ...FTS.map((q) => [q[0], q[1]] as [string, string])] as [
                  string,
                  string,
                ][]
              }
              v={t.ft ?? ''}
              on={(ft) => m({ ft: ft || undefined })}
            />
            <Esc
              l="Letra do texto"
              o={FBS.map((q) => [q[0], q[1]] as [string, string])}
              v={t.fb ?? 'cabin'}
              on={(fb) => m({ fb })}
            />
            <Fd l={`Tamanho do texto: ${t.ts ?? 100}%`}>
              <input
                type="range"
                min={85}
                max={130}
                value={t.ts ?? 100}
                onChange={(e) => m({ ts: +e.target.value })}
              />
            </Fd>
          </>
        )}
        {ab === 'cel' && (
          <>
            <p>Vale para este aparelho, em todas as fichas.</p>
            <Tg
              l="Modo leve"
              x="Desliga o que se mexe no fundo. Gasta menos bateria"
              v={!!cfg.cel.leve}
              on={(leve) => cel({ leve })}
            />
            <Tg l="Botões maiores" v={!!cfg.cel.gr} on={(gr) => cel({ gr })} />
            <Tg
              l="Vibrar nos dados"
              x="Só em aparelhos que deixam. O iPhone não deixa"
              v={!!cfg.cel.vib}
              on={(vib) => cel({ vib })}
            />
            <Tg l="Manter a tela acesa" v={!!cfg.cel.acesa} on={(acesa) => cel({ acesa })} />
          </>
        )}
        {ab === 'meus' && (
          <>
            <p>Guarde o jeito desta ficha para usar em outras.</p>
            <button
              className="b p jsf"
              onClick={async () => {
                const n = await askText({ title: 'Nome do tema', initial: s.nome });
                if (n) {
                  setCfg((c) => ({ ...c, temas: [...c.temas, { n, t }] }));
                  toast('Tema guardado');
                }
              }}
            >
              Guardar o tema atual
            </button>
            {cfg.temas.map((q, i) => (
              <div key={i} className="lin nw">
                <button
                  className="b flex-1 jl"
                  onClick={() => up('tema', (x) => ({ ...x, tema: { ...q.t } }))}
                >
                  {q.n}
                </button>
                <IB
                  n="x"
                  t="Apagar tema"
                  on={() => setCfg((c) => ({ ...c, temas: c.temas.filter((_, j) => j !== i) }))}
                />
              </div>
            ))}
          </>
        )}
      </div>
    </Mod>
  );
}
