/** Limits for untrusted pages, so a hostile one cannot exhaust the worker's CPU or memory. */
export const MAX_JSON_LD_BLOCKS = 32
export const MAX_GRAPH_NODES = 2000
export const MAX_GRAPH_DEPTH = 8
export const MAX_INGREDIENTS = 250
export const MAX_INSTRUCTIONS = 250
export const MAX_FIELD_CHARS = 4000

/** A week. Longer is bad data, not a recipe. */
export const MAX_MINUTES = 60 * 24 * 7

/** `createRecipeSchema.servings` rejects 0. The maximum catches "makes 2000 cookies". */
export const MIN_SERVINGS = 1
export const MAX_SERVINGS = 1000

/**
 * Only the entities that turn up in recipe JSON-LD: the full HTML5 table has
 * 2000+ entries. Others stay as literal text.
 */
export const NAMED_ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: '\'',
  nbsp: ' ',
  ensp: ' ',
  emsp: ' ',
  thinsp: ' ',
  hellip: '…',
  mdash: '—',
  ndash: '–',
  minus: '−',
  lsquo: '‘',
  rsquo: '’',
  ldquo: '“',
  rdquo: '”',
  sbquo: '‚',
  bdquo: '„',
  bull: '•',
  middot: '·',
  times: '×',
  divide: '÷',
  deg: '°',
  frac12: '½',
  frac13: '⅓',
  frac14: '¼',
  frac15: '⅕',
  frac16: '⅙',
  frac18: '⅛',
  frac23: '⅔',
  frac25: '⅖',
  frac34: '¾',
  frac35: '⅗',
  frac38: '⅜',
  frac45: '⅘',
  frac56: '⅚',
  frac58: '⅝',
  frac78: '⅞',
  aacute: 'á',
  agrave: 'à',
  acirc: 'â',
  auml: 'ä',
  aring: 'å',
  ccedil: 'ç',
  eacute: 'é',
  egrave: 'è',
  ecirc: 'ê',
  euml: 'ë',
  iacute: 'í',
  icirc: 'î',
  ntilde: 'ñ',
  oacute: 'ó',
  ocirc: 'ô',
  ouml: 'ö',
  uacute: 'ú',
  uuml: 'ü',
  szlig: 'ß',
  copy: '©',
  reg: '®',
  trade: '™',
  euro: '€',
  pound: '£',
}
