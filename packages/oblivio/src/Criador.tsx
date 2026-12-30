/* O guia: monta a Persona passo a passo, já mudando a ficha. */
import { useState } from 'react';
import { MOTIVACOES, PAPEIS } from './papeis';
import {
  ATRIBUTOS,
  comLimite,
  divideLimite,
  NOME_DA_REGIAO,
  perdeu,
  PONTOS_DE_ATRIBUTO,
  REGIOES,
} from './regras';
import { Catalogo } from './Mochila';
import { CartaoDoPapel, SobreOPapel } from './TelaDePapeis';
import { CONHECIMENTOS } from './textos';
import { Campo, Cartao, Conta, Desenho, Texto, useFicha } from './ui';

const PASSOS = [
  'Papel',
  'Quem é',
  'Atributos',
  'Conhecimentos',
  'Habilidade',
  'Estresse',
  'Equipamento',
] as const;

export function Criador({ fim }: { fim: () => void }) {
  const { s, c, up } = useFicha();
  const [passo, setPasso] = useState(0);
  const doPapel = c.papel.esp;
  const marcados = CONHECIMENTOS.filter(({ k }) => s.conh[k]).length;
  /** O que falta no passo, se faltar. */
  const falta = [
    '',
    s.nome.trim() ? '' : 'Falta o nome.',
    c.pontos === PONTOS_DE_ATRIBUTO
      ? ''
      : c.pontos < PONTOS_DE_ATRIBUTO
        ? `Faltam ${PONTOS_DE_ATRIBUTO - c.pontos} pontos.`
        : `Passou ${c.pontos - PONTOS_DE_ATRIBUTO} pontos.`,
    marcados === c.especialidades
      ? ''
      : marcados < c.especialidades
        ? `Faltam ${c.especialidades - marcados}.`
        : `Passou ${marcados - c.especialidades}.`,
    c.papel.un.some(([nome]) => s.habsel[nome]) ? '' : 'Nenhuma marcada.',
    c.distribuido === c.limite ? '' : `Distribuídos ${c.distribuido} de ${c.limite}.`,
    '',
  ];
  const vai = (qual: number) => {
    setPasso(qual);
    document.querySelector('.obl .guia')?.scrollIntoView({ block: 'start' });
  };
  const campo = (chave: 'nome' | 'jogador' | 'motivacao' | 'descricao') => ({
    v: s[chave],
    on: (valor: string) => up(`campo ${chave}`, (antes) => ({ ...antes, [chave]: valor })),
  });
  return (
    <div className="guia">
      <nav className="passos" aria-label="Passos do guia">
        {PASSOS.map((nome, i) => (
          <button
            key={nome}
            className={`${i === passo ? 'on' : ''}${i < passo && !falta[i] ? ' feito' : ''}`}
            aria-current={i === passo ? 'step' : undefined}
            onClick={() => vai(i)}
          >
            {i + 1}. {nome}
          </button>
        ))}
      </nav>
      <Cartao t={PASSOS[passo]}>
        <div className="z">
          {passo === 0 && (
            <>
              <p className="texto">O que a sua Persona faz quando tudo dá errado?</p>
              <div className="duas">
                <div>
                  {PAPEIS.map((papel) => (
                    <CartaoDoPapel
                      key={papel.k}
                      papel={papel}
                      sel={s.papel === papel.k}
                      on={() => up('papel', (antes) => ({ ...antes, papel: papel.k }))}
                    />
                  ))}
                </div>
                <div className="sobre">
                  <div className="nomeDoPapel" style={{ color: c.papel.cor }}>
                    <Desenho n={c.papel.img} />
                    {c.papel.n}
                  </div>
                  <SobreOPapel papel={c.papel} />
                </div>
              </div>
            </>
          )}
          {passo === 1 && (
            <div className="grid">
              <Campo l="Nome">
                <Texto {...campo('nome')} autoFocus />
              </Campo>
              <Campo l="Jogador">
                <Texto {...campo('jogador')} />
              </Campo>
              <Campo l="Motivação">
                <Texto {...campo('motivacao')} placeholder="escreva a sua ou escolha abaixo" />
              </Campo>
              <div className="duas">
                {MOTIVACOES.map(([nome, texto]) => (
                  <button
                    key={nome}
                    className={`escolha${s.motivacao === nome ? ' on' : ''}`}
                    aria-pressed={s.motivacao === nome}
                    onClick={() => up('motivacao', (antes) => ({ ...antes, motivacao: nome }))}
                  >
                    <b>{nome}</b>
                    <span>{texto}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
          {passo === 2 && (
            <>
              <p className="texto">
                {PONTOS_DE_ATRIBUTO} pontos para dividir. Restam{' '}
                <b className={c.pontos > PONTOS_DE_ATRIBUTO ? 'warn' : 'badge'}>
                  {PONTOS_DE_ATRIBUTO - c.pontos}
                </b>
                .
              </p>
              <div className="duas">
                <div className="grid">
                  {ATRIBUTOS.map(([chave, nome, , cor, img]) => (
                    <div key={chave} className="attr">
                      <Desenho n={img} className="aicon" />
                      <span className="nm" style={{ color: cor }}>
                        {nome}
                      </span>
                      <Conta
                        l={nome}
                        v={s[chave]}
                        max={s[chave] + Math.max(0, PONTOS_DE_ATRIBUTO - c.pontos)}
                        on={(valor) =>
                          up(`campo ${chave}`, (antes) => ({ ...antes, [chave]: valor }))
                        }
                      />
                    </div>
                  ))}
                </div>
                <div className="grid">
                  {(
                    [
                      ['Fôlego', c.folego, 'Carne e Determinação', 'asp_folego'],
                      ['Dor', c.dor, 'Força e Prontidão', 'asp_dor'],
                      ['Coragem', c.coragem, 'Determinação e Mente', 'asp_coragem'],
                      ['Proteção', c.protecao, 'Carne e Prontidão', 'asp_protecao'],
                      ['Velocidade', c.velocidade, 'Prontidão e Determinação', 'asp_velocidade'],
                    ] as const
                  ).map(([nome, valor, de, img]) => (
                    <div key={nome} className="asp">
                      <span className="aspl">
                        <Desenho n={img} className="aicon" />
                        <span>
                          <span className="nm">{nome}</span>
                          <span className="fraco miudo bloco">metade de {de}</span>
                        </span>
                      </span>
                      <span className="vl">{valor}</span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
          {passo === 3 && (
            <>
              <p className="texto">
                Marque <b className="badge">{c.especialidades}</b>: 3 entre os do seu Papel e o
                resto entre todos. Marcados: {marcados}.
              </p>
              <div className="duas">
                {[...CONHECIMENTOS]
                  .sort((a, b) => Number(doPapel.includes(b.n)) - Number(doPapel.includes(a.n)))
                  .map(({ k, n, cor, x }) => (
                    <button
                      key={k}
                      className={`escolha${s.conh[k] ? ' on' : ''}`}
                      aria-pressed={!!s.conh[k]}
                      onClick={() =>
                        up('conh', (antes) => ({
                          ...antes,
                          conh: { ...antes.conh, [k]: !antes.conh[k] },
                        }))
                      }
                    >
                      <b style={{ color: cor }}>
                        <Desenho n={`con_${k}`} className="cicon" />
                        {n}
                        {doPapel.includes(n) && <i className="selo">Papel</i>}
                      </b>
                      <span>{x}</span>
                    </button>
                  ))}
              </div>
            </>
          )}
          {passo === 4 && (
            <>
              <p className="texto">
                Você já tem <b>{c.papel.ini[0]}</b>. Marque com que Habilidade Única começa.
              </p>
              <div className="duas">
                {c.papel.un.map(([nome, texto]) => (
                  <button
                    key={nome}
                    className={`escolha${s.habsel[nome] ? ' on' : ''}`}
                    aria-pressed={!!s.habsel[nome]}
                    onClick={() =>
                      up('hab', (antes) => ({
                        ...antes,
                        habsel: { ...antes.habsel, [nome]: !antes.habsel[nome] },
                      }))
                    }
                  >
                    <b>{nome}</b>
                    <span>{texto}</span>
                  </button>
                ))}
              </div>
            </>
          )}
          {passo === 5 && (
            <>
              <p className="texto">
                O limite é <b className="badge">{c.limite}</b> ({c.papel.lim} do Papel + Carne ou
                Determinação). Divida pelas regiões do corpo. Distribuídos: {c.distribuido}.
              </p>
              <div className="grid estreito">
                {REGIOES.filter(([k]) => !perdeu(s, k)).map(([k]) => (
                  <div key={k} className="attr">
                    <Desenho n={`it_${k}`} className="aicon" />
                    <span className="nm">{NOME_DA_REGIAO[k]}</span>
                    <Conta
                      l={NOME_DA_REGIAO[k]}
                      v={s.estresse[k].m}
                      on={(valor) => up(`campo limite ${k}`, (antes) => comLimite(antes, k, valor))}
                    />
                  </div>
                ))}
                <button className="tbtn" onClick={() => up('limite', divideLimite)}>
                  Dividir por igual
                </button>
              </div>
            </>
          )}
          {passo === 6 && (
            <>
              <p className="texto">
                O “+” põe na mochila. Espaços: {c.usados} de {c.espacos}. Combine com Quem Narra o
                que a Persona leva.
              </p>
              {s.inv.length > 0 && (
                <div className="linha">
                  {s.inv.map((item, i) => (
                    <button
                      key={i}
                      className="espb largo"
                      aria-label={`Tirar da mochila: ${item.n}`}
                      onClick={() =>
                        up('item', (antes) => ({
                          ...antes,
                          inv: antes.inv.filter((_, j) => j !== i),
                        }))
                      }
                    >
                      {item.n} ✕
                    </button>
                  ))}
                </div>
              )}
              <div className="catalogo">
                <Catalogo />
              </div>
            </>
          )}
        </div>
      </Cartao>
      <div className="linha fim rodape">
        <span className="fraco">{falta[passo]}</span>
        {passo > 0 && (
          <button className="tbtn" onClick={() => vai(passo - 1)}>
            Voltar
          </button>
        )}
        {passo < PASSOS.length - 1 ? (
          <button className="tbtn forte" onClick={() => vai(passo + 1)}>
            Continuar
          </button>
        ) : (
          <button className="tbtn forte" onClick={fim}>
            Abrir a folha
          </button>
        )}
      </div>
    </div>
  );
}
