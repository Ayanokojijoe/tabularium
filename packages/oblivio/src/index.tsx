/* A ficha "Oblívio", para o app usar. */
import './letras';
import './estilo.css';
import './mesa.css';

export { FolhaDeOblivio, MesaDeOblivio } from './App';
export { doTexto, emTexto, juntaCriado, leArquivo, leCriado, leMesa, NADA_CRIADO } from './guarda';
export { ordemDaMesa } from './cena';
export { contas, fichaNova } from './regras';
export type { Criado, DaMesa, Ficha, Mesa, Rolagem } from './tipos';
