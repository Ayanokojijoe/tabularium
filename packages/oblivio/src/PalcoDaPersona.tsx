/* O palco na folha de quem joga: a cena que Quem Narra mostra, e a vez dele. */
import { useState } from 'react';
import { leToken, porque } from './arquivos';
import { ArmasDaPersona, faltaPa, ImagemDoPalco, PA_DE_MOVER, type Golpe } from './Golpes';
import { custoEmPa } from './automacao';
import { arteDe } from './imagens';
import { confirma } from './Confirmacao';
import { atira } from './itens';
import { Palco, Passos } from './Palco';
import { comDanoFeito, PA_DO_ATAQUE } from './regras';
import type { PalcoDaFicha } from './ponte';
import { useRolagem } from './Rolagem';
import type { Figurante } from './tipos';
import { Dobra, useFicha, usePalco } from './ui';

export function PalcoDaPersona({ palco, abre }: { palco: PalcoDaFicha; abre?: number }) {
  const { cena, eu, joga, passa } = palco;
  const { s, c, up } = useFicha();
  const { toast } = usePalco();
  const { combate, solta, fechaDados } = useRolagem();
  const [sel, setSel] = useState('');
  const [golpe, setGolpe] = useState<Golpe | null>(null);
  /** O dano que espera a Proteção do alvo cair. */
  const [espera, setEspera] = useState<{ golpe: Golpe; para: string } | null>(null);
  const meu = cena.quem.find(({ ficha }) => ficha === eu);
  const visto = cena.quem.find(({ id }) => id === sel);
  const gasta = (quanto: number) =>
    up('pa', (antes) => ({
      ...antes,
      pa: { ...antes.pa, c: Math.max(0, antes.pa.c - custoEmPa(antes, quanto)) },
    }));
  const dobrou = () => up('usos', (antes) => comDanoFeito(antes, true));
  const mira = (um: Figurante, perto: boolean) => {
    if (!golpe?.risco) return;
    if (um.ficha) {
      toast('Em quem joga, só Quem Narra causa PE.');
      return;
    }
    if (!perto) {
      toast('Fora do alcance: o lugar do alvo conta da frente da fila dele.');
      return;
    }
    const { risco } = golpe;
    setGolpe(null);
    gasta(PA_DO_ATAQUE);
    const { item } = golpe;
    if (item !== undefined) up('pa', (antes) => atira(antes, item));
    combate(
      risco.regioes,
      risco.esp,
      { s, up },
      {
        n: um.n,
        acerta: (prot) => {
          if (!prot) return;
          const pe = um.aberto ? solta(`Dano, ${golpe.n}`, golpe.d) : 0;
          if (pe) dobrou();
          joga({ t: 'ferir', para: um.id, prot, pe });
          setEspera(pe ? null : { golpe, para: um.id });
        },
      },
    );
  };
  const quebrado =
    espera && cena.quem.find(({ id, aberto, caiu }) => id === espera.para && aberto && !caiu);
  const trava = s.maz.semfolego ? 'Sem Fôlego: não pode se mover.' : faltaPa(s.pa.c, PA_DE_MOVER);
  const comoAparece = (
    <div className="linha" role="group" aria-label="Como você aparece no palco">
      <span className="fraco">Você aparece como:</span>
      <button
        className={`espb largo${s.corpo ? '' : ' on'}`}
        aria-pressed={!s.corpo}
        onClick={() => up('corpo', ({ corpo: _, ...resto }) => resto)}
      >
        Figura do Papel
      </button>
      <button
        className="espb largo"
        onClick={() => {
          leToken(s.portrait || arteDe(s.papel), c.papel.cor)
            .then((corpo) => up('corpo', (antes) => ({ ...antes, corpo })))
            .catch((erro: unknown) => toast(porque(erro)));
        }}
      >
        Token {s.portrait ? 'da foto de perfil' : 'do Papel'}
      </button>
      <ImagemDoPalco
        tem={s.corpo}
        retrato={s.portrait}
        arte={s.papel}
        cor={c.papel.cor}
        on={(corpo) => up('corpo', (antes) => ({ ...antes, corpo }))}
      />
    </div>
  );
  const entrar = (
    <div className="recebe linha">
      <b className="tit cresce">Sua Persona está fora da cena.</b>
      <button className="tbtn forte" onClick={() => joga({ t: 'entrar' })}>
        Entrar na cena
      </button>
    </div>
  );
  if (!cena.quem.length) {
    return (
      <div className="entrada">
        {entrar}
        {comoAparece}
      </div>
    );
  }
  return (
    <Palco
      abre={abre}
      cena={cena}
      sel={sel || meu?.id || ''}
      aoEscolher={(id) => {
        setSel(id === meu?.id ? '' : id);
        setGolpe(null);
      }}
      mira={golpe}
      aoMirar={mira}
      vale={({ ficha }) => !ficha}
    >
      {quebrado && (
        <div className="recebe linha">
          <b className="tit cresce">A Proteção de {quebrado.n} acabou!</b>
          <button
            className="tbtn forte"
            onClick={() => {
              const pe = solta(`Dano, ${espera.golpe.n}`, espera.golpe.d);
              dobrou();
              joga({ t: 'ferir', para: quebrado.id, prot: 0, pe });
              setEspera(null);
            }}
          >
            Rolar {espera.golpe.d} PE
          </button>
          <button className="x" aria-label="Deixar para lá" onClick={() => setEspera(null)}>
            ✕
          </button>
        </div>
      )}
      {visto && visto !== meu && (
        <p className="texto">
          <b>{visto.n}</b>, lugar {visto.lugar || 'na reserva'}
          {visto.estado ? `. ${visto.estado.x}` : ''}
          {visto.maz.length ? `. ${visto.maz.join(', ')}` : ''}.
        </p>
      )}
      {!meu ? (
        <>
          {entrar}
          {comoAparece}
        </>
      ) : (
        <Dobra
          // Na vez dela, já abre.
          key={String(cena.vez === meu.id)}
          comeca={cena.vez === meu.id}
          t={cena.vez === meu.id ? 'É a sua vez: agir pelo palco' : 'Agir pelo palco'}
          className="solta"
        >
          <div className="ficante">
            <ArmasDaPersona
              id={meu.id}
              f={s}
              golpe={golpe}
              arma={(novo) => {
                setGolpe(novo);
                if (novo) fechaDados?.();
              }}
            />
            <div>
              <div className="sub">
                Andar ({PA_DE_MOVER} PA) · você tem {s.pa.c} de {s.pa.m} PA
              </div>
              <div className="linha">
                <Passos
                  um={meu}
                  cena={cena}
                  trava={trava}
                  move={(lugar) => {
                    gasta(PA_DE_MOVER);
                    joga({ t: 'mover', lugar });
                  }}
                />
                {passa && cena.vez === meu.id && (
                  <button className="tbtn forte" onClick={passa}>
                    Terminar a minha vez
                  </button>
                )}
              </div>
              {comoAparece}
              <div className="linha">
                <button
                  className="espb largo perigo"
                  onClick={async () => {
                    if (
                      await confirma({
                        title: 'Sair da cena?',
                        message: 'Sua Persona sai do combate. Dá para entrar de novo.',
                        confirmLabel: 'Sair',
                      })
                    )
                      joga({ t: 'sair' });
                  }}
                >
                  Sair da cena
                </button>
              </div>
            </div>
          </div>
        </Dobra>
      )}
    </Palco>
  );
}
