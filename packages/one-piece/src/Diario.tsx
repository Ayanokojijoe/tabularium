/* O que você carrega e as anotações. */
import { useState } from 'react';
import { bl, log, uid, val } from './calc';
import { poe } from './Banco';
import { Fd, IB, Pn, Ps, Tx, useApp } from './ui';
export function Diario() {
  const { s, up, go } = useApp(),
    [it, setIt] = useState(''),
    [b, setB] = useState(''),
    q = parseInt(b.replace(/\D/g, '')) || 0,
    din = (k: number) => {
      if (!q) return;
      up('dinheiro', (x) =>
        log(
          { ...x, ber: x.ber + k * q },
          k > 0 ? 'Ganhou' : 'Gastou',
          '',
          bl(q),
          k > 0 ? 's' : 'f',
        ),
      );
      setB('');
    };
  return (
    <div className="g2 dia">
      <div className="grid gap-6">
        <Pn t="Dinheiro" end={<b className="nmb">{bl(s.ber)}</b>}>
          <form
            className="lin nw"
            onSubmit={(e) => {
              e.preventDefault();
              din(1);
            }}
          >
            <Tx aria-label="Valor" placeholder="Valor em Bellys" v={b} on={setB} />
            <button className="b p">Ganhar</button>
            <button type="button" className="b" onClick={() => din(-1)}>
              Gastar
            </button>
          </form>
        </Pn>
        <Pn
          t="Bagagem"
          end={
            <button className="b s" onClick={() => go('banco')}>
              Comprar no banco
            </button>
          }
        >
          <form
            className="lin nw mb-3"
            onSubmit={(e) => {
              e.preventDefault();
              if (it.trim()) up('item', (x) => poe(x, it.trim(), 0));
              setIt('');
            }}
          >
            <Tx aria-label="Item" placeholder="Um item" v={it} on={setIt} />
            <button className="b p">Guardar</button>
          </form>
          <ul className="tri bag">
            {s.eq.map((e) => (
              <li key={e.id}>
                <div className="min-w-0 flex-1">
                  <Tx
                    aria-label="Item"
                    v={e.n}
                    on={(n) =>
                      up('campo item', (x) => ({
                        ...x,
                        eq: x.eq.map((z) => (z.id === e.id ? { ...z, n } : z)),
                      }))
                    }
                  />
                  {e.x && <small className="di">{e.x}</small>}
                </div>
                <Ps
                  h
                  l={e.n}
                  v={e.q}
                  a={0}
                  b={9999}
                  on={(n) =>
                    up('campo item', (x) => ({
                      ...x,
                      eq: x.eq.map((z) => (z.id === e.id ? { ...z, q: n } : z)),
                    }))
                  }
                />
                <IB
                  n="x"
                  t={`Tirar ${e.n}`}
                  s={16}
                  on={() => up('item', (x) => ({ ...x, eq: x.eq.filter((z) => z.id !== e.id) }))}
                />
              </li>
            ))}
          </ul>
          <p className="di mt-3">Você carrega até {val(s, 'for') * 10} kg.</p>
        </Pn>
      </div>
      <div className="grid gap-6">
        <Pn
          t="Outras características"
          end={
            <IB
              n="mais"
              t="Pôr"
              on={() =>
                up('extra', (x) => ({ ...x, car: [...x.car, { id: uid(), n: '', x: '' }] }))
              }
            />
          }
        >
          {s.car.map((c) => (
            <div key={c.id} className="cre">
              <Fd l="Nome">
                <Tx
                  v={c.n}
                  on={(n) =>
                    up('campo extra', (x) => ({
                      ...x,
                      car: x.car.map((z) => (z.id === c.id ? { ...z, n } : z)),
                    }))
                  }
                />
              </Fd>
              <IB
                n="x"
                t="Apagar"
                s={16}
                on={() => up('extra', (x) => ({ ...x, car: x.car.filter((z) => z.id !== c.id) }))}
              />
              <Tx
                area
                rows={2}
                aria-label="O que faz"
                placeholder="O que faz"
                v={c.x}
                on={(v) =>
                  up('campo extra', (x) => ({
                    ...x,
                    car: x.car.map((z) => (z.id === c.id ? { ...z, x: v } : z)),
                  }))
                }
              />
            </div>
          ))}
          {!s.car.length && <p className="vaz">Para o que o mestre inventar.</p>}
        </Pn>
        <Pn t="Anotações">
          <Tx
            area
            rows={9}
            aria-label="Anotações"
            placeholder="Ilhas, nomes, dívidas"
            v={s.nota}
            on={(v) => up('campo nota', (x) => ({ ...x, nota: v }))}
          />
        </Pn>
      </div>
    </div>
  );
}
