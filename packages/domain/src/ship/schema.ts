import { z } from 'zod';
import { IdSchema, LabelSchema, TimestampSchema } from '../schema/primitives';
import { FieldValueSchema } from '../sheet/schema';

/** Pessoas com ficha no navio (as da campanha e as que já saíram dela). */
export const SHIP_CREW_LIMIT = 100;
/** Itens do cofre, contando os tirados (que o navio lembra para não voltarem). */
export const SHIP_ITEM_LIMIT = 400;
export const SHIP_LOG_LIMIT = 60;
/** Campos da nave (o sistema tem uns 40, e cada pessoa a bordo tem o lugar dela). */
export const SHIP_FIELD_LIMIT = 160;
/** Letras em cada campo e em todos juntos: o navio inteiro viaja numa mensagem da sessão. */
export const SHIP_FIELD_SIZE = 5000;
export const SHIP_FIELDS_SIZE = 200_000;
/** Em quantas funções do navio uma pessoa trabalha; ser capitão já é uma delas. */
export const SHIP_DUTY_LIMIT = 3;

export const SHIP_POSTS = [
  'navegacao',
  'limpeza',
  'vigilancia',
  'artilharia',
  'alimentacao',
] as const;
export type ShipPost = (typeof SHIP_POSTS)[number];

export const SHIP_ROOMS = [
  'aposento-do-capitao',
  'biblioteca',
  'cela',
  'cozinha',
  'dispensa',
  'dormitorio',
  'enfermaria',
  'laboratorio',
  'refeitorio',
  'sala-das-maquinas',
  'sala-de-ferramentas',
  'sala-de-treinamento',
  'sala-do-tesouro',
] as const;
export type ShipRoom = (typeof SHIP_ROOMS)[number];

const at = TimestampSchema;
const count = (max: number) => z.number().int().min(0).max(max);
const AmountSchema = z.number().int().min(-1e15).max(1e15);

/** O que o navio é: quem o muda é o Mestre ou o capitão. */
export const ShipBuildSchema = z.object({
  name: LabelSchema,
  /** Nome do bando. */
  crew: z.string().trim().max(100),
  size: z.enum(['pequeno', 'medio', 'grande', 'enorme', 'colossal']),
  wood: z.enum(['cedro', 'carvalho', 'cerejeira', 'adam']),
  plating: z.enum(['nenhuma', 'aco', 'aco-temperado']),
  masts: count(20),
  mast: z.enum(['simples', 'composto', 'multiplo']),
  sail: z.enum(['lona', 'linho', 'seda']),
  rudder: z.enum(['tora', 'circular']),
  decks: count(20),
  cannon: z.enum(['horn', 'parrot', 'morteiro']),
  cannons: count(100),
  harpoons: count(100),
  /** Velocidade, em nós. */
  speed: z.number().min(0).max(1000),
  hull: z.number().int().min(1).max(1_000_000),
  /** Quantos cômodos cabem. */
  space: count(1000),
});
export type ShipBuild = z.infer<typeof ShipBuildSchema>;

/** Uma pessoa a bordo. Só ela (ou o Mestre) muda o próprio registro. */
export const ShipMateSchema = z.object({
  id: IdSchema,
  at,
  /** Nome do personagem. */
  name: LabelSchema,
  /** Profissão. */
  role: z.string().trim().max(100),
  /** Modificador de Espírito: o do capitão serve para os canhões. */
  spirit: z.number().int().min(-100).max(100),
  posts: z.array(z.enum(SHIP_POSTS)).max(SHIP_POSTS.length),
  /** O Mestre a tirou do navio. */
  gone: z.literal(true).optional(),
});
export type ShipMate = z.infer<typeof ShipMateSchema>;

/**
 * Quanto cada pessoa somou ao dano do casco e ao cofre desde sempre. O total é a soma de todas:
 * duas mudanças ao mesmo tempo valem as duas.
 */
export const ShipTallySchema = z.object({
  id: IdSchema,
  at,
  damage: AmountSchema,
  belly: AmountSchema,
});
export type ShipTally = z.infer<typeof ShipTallySchema>;

export const ShipItemSchema = z.object({
  id: IdSchema,
  at,
  name: LabelSchema,
  /** Ex.: "12 dias", "18". */
  amount: z.string().trim().max(60),
  gone: z.literal(true).optional(),
});
export type ShipItem = z.infer<typeof ShipItemSchema>;

export const SHIP_ACTS = [
  'dano',
  'reparo',
  'guardou',
  'retirou',
  'assumiu',
  'saiu',
  'comodo',
  'tripulantes',
  'pos-item',
  'mudou-item',
  'tirou-item',
  'navio',
  'capitao',
] as const;

/** Uma linha do registro: quem fez o quê. */
export const ShipLogSchema = z.object({
  id: IdSchema,
  at,
  by: IdSchema,
  act: z.enum(SHIP_ACTS),
  n: z.number().int().min(0).max(1e15).optional(),
  what: z.string().max(100).optional(),
});
export type ShipLog = z.infer<typeof ShipLogSchema>;

/**
 * Um campo do sistema que é da nave, e não de uma pessoa (Vácuo: casco, ar, compartimentos). Vale
 * a mudança mais nova de cada campo.
 */
export const ShipFieldSchema = z.object({
  id: IdSchema,
  at,
  value: FieldValueSchema.refine(
    (value) => JSON.stringify(value).length <= SHIP_FIELD_SIZE,
    'Texto grande demais para a nave',
  ),
});
export type ShipField = z.infer<typeof ShipFieldSchema>;

/**
 * O navio do bando (One Piece) ou a nave da tripulação (Vácuo), um por campanha. Cada aparelho tem uma cópia, e elas se juntam
 * como as do mural: cada parte tem o horário da última mudança, e vale a mais nova.
 */
export const ShipSchema = z.object({
  captain: z.object({ at, id: IdSchema.nullable() }).optional(),
  build: ShipBuildSchema.extend({ at }).optional(),
  rooms: z
    .object({ at, built: z.partialRecord(z.enum(SHIP_ROOMS), z.number().int().min(1).max(100)) })
    .optional(),
  /** Tripulantes contratados, sem ficha: quantos são e quantos trabalham em cada posto. */
  recruits: z
    .object({ at, total: count(1000), posts: z.record(z.enum(SHIP_POSTS), count(1000)) })
    .optional(),
  mates: z.array(ShipMateSchema).max(SHIP_CREW_LIMIT),
  tallies: z.array(ShipTallySchema).max(SHIP_CREW_LIMIT),
  items: z.array(ShipItemSchema).max(SHIP_ITEM_LIMIT),
  log: z.array(ShipLogSchema).max(SHIP_LOG_LIMIT),
  /** Ausente nos navios gravados por versões anteriores. */
  fields: z
    .array(ShipFieldSchema)
    .max(SHIP_FIELD_LIMIT)
    .refine(
      (fields) =>
        fields.reduce((total, { value }) => total + JSON.stringify(value).length, 0) <=
        SHIP_FIELDS_SIZE,
      'Há texto demais na nave',
    )
    .optional(),
});
export type Ship = z.infer<typeof ShipSchema>;

export const EMPTY_SHIP: Ship = { mates: [], tallies: [], items: [], log: [] };
