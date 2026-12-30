import { useRef, useState, type CSSProperties } from 'react';
import { leRetrato, porque } from './arquivos';
import { EQUIPAMENTOS, MODIFICACOES } from './equipamento';
import { figuraDoItem } from './imagens';
import { doCatalogo, itemNovo, quebrado } from './regras';
import type { Item } from './tipos';
import { Area, Desenho, Dobra, Janela, Numero, Texto, useFicha, usePalco } from './ui';

const fundo = ({ img }: Item): CSSProperties | undefined =>
  img ? { backgroundImage: `url("${figuraDoItem(img)}")` } : undefined;

/** Muda, tira ou põe um item. */
function useItens() {
  const { up } = useFicha();
  return {
    muda: (i: number, parte: Partial<Item>) =>
      up(`campo item ${i} ${Object.keys(parte).join()}`, (antes) => ({
        ...antes,
        inv: antes.inv.map((item, j) => (j === i ? { ...item, ...parte } : item)),
      })),
    tira: (i: number) =>
      up('item', (antes) => ({ ...antes, inv: antes.inv.filter((_, j) => j !== i) })),
    poe: (item: Item) => up('item', (antes) => ({ ...antes, inv: [...antes.inv, item] })),
  };
}

function Foto({ i, item, className }: { i: number; item: Item; className: string }) {
  const { muda } = useItens();
  const { toast } = usePalco();
  const arquivo = useRef<HTMLInputElement>(null);
  return (
    <>
      <button
        className={className}
        style={fundo(item)}
        title="Trocar a foto"
        aria-label={`Trocar a foto de ${item.n || 'item'}`}
        onClick={() => arquivo.current?.click()}
      >
        {!item.img && 'img'}
      </button>
      <input
        ref={arquivo}
        type="file"
        accept="image/*"
        hidden
        onChange={(evento) => {
          const [foto] = evento.target.files ?? [];
          evento.target.value = '';
          if (!foto) return;
          leRetrato(foto, 90).then(
            (img) => muda(i, { img }),
            (erro: unknown) => toast(porque(erro)),
          );
        }}
      />
    </>
  );
}

function Durabilidade({ i, item }: { i: number; item: Item }) {
  const { muda } = useItens();
  const { dm, dc } = item;
  return (
    <>
      <Numero
        className="invdm"
        title="Durabilidade máxima (0 = sem)"
        aria-label={`Durabilidade máxima de ${item.n || 'item'}`}
        vazio
        v={dm}
        on={(maximo) => muda(i, { dm: maximo, dc: dc && dc <= maximo ? dc : maximo })}
      />
      {dm > 0 && (
        <>
          <div className="dctl">
            <button
              aria-label="Durabilidade: menos 1"
              onClick={() => muda(i, { dc: Math.max(0, dc - 1) })}
            >
              –
            </button>
            <div className="dbar">
              <i style={{ width: `${(dc / dm) * 100}%` }} />
            </div>
            <span className="dcur">{dc}</span>
            <button
              aria-label="Durabilidade: mais 1"
              onClick={() => muda(i, { dc: Math.min(dm, dc + 1) })}
            >
              +
            </button>
          </div>
          {quebrado(item) && <span className="brk">QUEBRADO</span>}
        </>
      )}
    </>
  );
}

const VISTA = 'oblivio-itens';

export function Mochila() {
  const { s, c } = useFicha();
  const { open } = usePalco();
  const { muda, tira, poe } = useItens();
  const [grade, setGrade] = useState(() => localStorage.getItem(VISTA) === 'grade');
  const ve = (nova: boolean) => {
    setGrade(nova);
    localStorage.setItem(VISTA, nova ? 'grade' : 'lista');
  };
  const casas = Math.max(12, Math.ceil((s.inv.length + 1) / 4) * 4);
  return (
    <>
      <div className="topo">
        Espaços: <span className={c.usados > c.espacos ? 'warn' : ''}>{c.usados}</span>/
        <span className="badge">{c.espacos}</span>
      </div>
      <div className="invtogrow">
        <button
          className={`invvbtn${grade ? '' : ' on'}`}
          aria-pressed={!grade}
          onClick={() => ve(false)}
        >
          ☰ Lista
        </button>
        <button
          className={`invvbtn${grade ? ' on' : ''}`}
          aria-pressed={grade}
          onClick={() => ve(true)}
        >
          ▦ Grade
        </button>
      </div>
      {grade ? (
        <div className="i-invgrid">
          {s.inv.map((item, i) => (
            <button
              key={i}
              className="gcell"
              title={item.n}
              onClick={() => open(<FichaDoItem i={i} />)}
            >
              <span
                className={`gslot fill${item.eq ? ' eqp' : ''}${quebrado(item) ? ' broken' : ''}`}
                style={fundo(item)}
              >
                {(item.pros || item.eq) && (
                  <span className="gbadges">
                    {item.pros && <span className="gb gbp">⚙</span>}
                    {item.eq && <span className="gb gbe">C</span>}
                  </span>
                )}
                {!item.img && <span className="gph">{item.n || 'item'}</span>}
                {item.t > 0 && <span className="gqt">{item.t}</span>}
                {item.dm > 0 && (
                  <span className="gdur">
                    <i style={{ width: `${(item.dc / item.dm) * 100}%` }} />
                  </span>
                )}
                {quebrado(item) && <span className="gbrk">✕</span>}
              </span>
              <span className="gname">{item.n || 'item'}</span>
            </button>
          ))}
          {Array.from({ length: casas - s.inv.length }, (_, i) =>
            i ? (
              <div key={i} className="gcell empty">
                <div className="gslot empty" />
              </div>
            ) : (
              <button
                key={i}
                className="gcell gadd"
                aria-label="Adicionar item"
                onClick={() => {
                  poe(itemNovo());
                  open(<FichaDoItem i={s.inv.length} />);
                }}
              >
                <span className="gslot gaddslot">+</span>
              </button>
            ),
          )}
        </div>
      ) : (
        <>
          {s.inv.map((item, i) => (
            <div
              key={i}
              className={`invcard${item.eq ? ' eqp' : ''}${quebrado(item) ? ' broken' : ''}`}
            >
              <div className="invtop">
                <Foto i={i} item={item} className="invimg" />
                <Texto
                  className="invn"
                  placeholder="item"
                  aria-label="Nome do item"
                  v={item.n}
                  on={(n) => muda(i, { n })}
                />
                <Numero
                  className="invt"
                  title="Espaços"
                  aria-label={`Espaços de ${item.n || 'item'}`}
                  vazio
                  v={item.t}
                  on={(t) => muda(i, { t })}
                />
                {item.pros && (
                  <span className="invprosb" title="Prótese: ocupa uma Região, Estr 5">
                    ⚙
                  </span>
                )}
                <label className="inveq" title="Carregado (não ocupa espaço)">
                  <input
                    type="checkbox"
                    aria-label={`${item.n || 'Item'} carregado`}
                    checked={item.eq}
                    onChange={(evento) => muda(i, { eq: evento.target.checked })}
                  />
                  C
                </label>
                <button
                  className="x"
                  aria-label={`Tirar ${item.n || 'item'}`}
                  onClick={() => tira(i)}
                >
                  ✕
                </button>
              </div>
              <Area
                className="invef"
                placeholder="efeito / anotação (opcional)"
                aria-label={`Efeito de ${item.n || 'item'}`}
                v={item.ef}
                on={(ef) => muda(i, { ef })}
              />
              <div className="invdur">
                <span className="dlb">⛨ Durab</span>
                <Durabilidade i={i} item={item} />
              </div>
            </div>
          ))}
          <button className="addln" onClick={() => poe(itemNovo())}>
            + item
          </button>
        </>
      )}
      <Dobra t="Catálogo de Equipamentos" className="solta">
        <Catalogo />
      </Dobra>
    </>
  );
}

export function Catalogo() {
  const { poe } = useItens();
  const { toast } = usePalco();
  return (
    <>
      {EQUIPAMENTOS.map(([grupo, itens]) => (
        <div key={grupo}>
          <div className="eqgrp">{grupo}</div>
          {itens.map((item) => (
            <div key={item.n} className="eqrow">
              <Desenho n={item.img} className="eqic" />
              <button
                className="eqadd"
                aria-label={`Pôr na mochila: ${item.n}`}
                onClick={() => {
                  poe(doCatalogo(item));
                  toast(`${item.n} na mochila`);
                }}
              >
                +
              </button>
              <div className="eqinfo">
                <div className="eqn">
                  {item.n} <span className="eqsp">({item.esp} esp)</span>
                </div>
                <div className="eqst">{item.st}</div>
                <div className="eqef">{item.ef}</div>
              </div>
            </div>
          ))}
        </div>
      ))}
      <div className="eqgrp">
        Modificações · +1 esp cada (limite: Consum. 1 · Leves 2 · Médios 3 · Pesados 4)
      </div>
      {MODIFICACOES.map(({ n, em, ef, img }) => (
        <div key={n} className="eqmodrow">
          <Desenho n={img} className="eqic" />
          <div className="eqmod">
            <b>{n}</b> <span className="fraco">({em})</span> — {ef}
          </div>
        </div>
      ))}
    </>
  );
}

function FichaDoItem({ i }: { i: number }) {
  const { s } = useFicha();
  const { close } = usePalco();
  const { muda, tira } = useItens();
  const item = s.inv.at(i);
  if (!item) return null;
  return (
    <Janela t={item.n || 'Item'}>
      <Foto i={i} item={item} className="mimg" />
      <label>
        <span className="ml">Nome</span>
        <Texto v={item.n} on={(n) => muda(i, { n })} />
      </label>
      <div className="mrow">
        <label style={{ flex: 1 }}>
          <span className="ml">Espaços</span>
          <Numero v={item.t} on={(t) => muda(i, { t })} />
        </label>
        <label>
          <span className="ml">Carregado</span>
          <input
            type="checkbox"
            checked={item.eq}
            onChange={(evento) => muda(i, { eq: evento.target.checked })}
          />
        </label>
      </div>
      <span className="ml">Durabilidade</span>
      <div className="invdur">
        <Durabilidade i={i} item={item} />
      </div>
      <label className="mlchk">
        <input
          type="checkbox"
          checked={item.pros}
          onChange={(evento) => muda(i, { pros: evento.target.checked })}
        />
        ⚙ É prótese (ocupa uma Região do corpo)
      </label>
      <label>
        <span className="ml">Efeito / anotação</span>
        <Area style={{ minHeight: 60 }} v={item.ef} on={(ef) => muda(i, { ef })} />
      </label>
      <button
        className="mdel"
        onClick={() => {
          tira(i);
          close();
        }}
      >
        ✕ Remover item
      </button>
    </Janela>
  );
}
