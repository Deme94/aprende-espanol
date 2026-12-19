import type { CefrLevel } from '../types/curriculum';

export type TenseId =
  | 'presente'
  | 'perfecto'
  | 'indefinido'
  | 'imperfecto'
  | 'futuro_ir'
  | 'imperativo'
  | 'subjuntivo';

export interface TenseMeta {
  id: TenseId;
  nameEs: string;
  nameZh: string;
  level: CefrLevel;
  usageZh: string;
}

export interface VerbEntry {
  infinitive: string;
  zh: string;
  group: '-ar' | '-er' | '-ir' | 'irregular';
  level: CefrLevel;
  forms: Partial<Record<TenseId, [string, string, string, string, string, string]>>;
  exampleEs: string;
  exampleZh: string;
}

export const PRONOUNS = ['yo', 'tú', 'él / ella / usted', 'nosotros/as', 'vosotros/as', 'ellos/as / ustedes'] as const;

export const TENSES: TenseMeta[] = [
  { id: 'presente', nameEs: 'Presente', nameZh: '陈述式现在时', level: 'A1', usageZh: '日常习惯、当前事实、普遍真理。' },
  { id: 'perfecto', nameEs: 'Pretérito Perfecto', nameZh: '现在完成时（西班牙常用）', level: 'A2', usageZh: '今天/本周/今年发生的事，或人生经历（hoy, esta semana, alguna vez）。' },
  { id: 'indefinido', nameEs: 'Pretérito Indefinido', nameZh: '简单过去时', level: 'A2', usageZh: '过去已彻底结束的具体动作（ayer, la semana pasada, en 2020）。' },
  { id: 'imperfecto', nameEs: 'Pretérito Imperfecto', nameZh: '过去未完成时', level: 'A2', usageZh: '过去的习惯、背景描述、当时的状态和年龄。' },
  { id: 'futuro_ir', nameEs: 'Futuro próximo (ir a)', nameZh: '近期将来时', level: 'A2', usageZh: '打算或即将发生的事情，日常对话最常用！' },
  { id: 'imperativo', nameEs: 'Imperativo afirmativo', nameZh: '肯定命令式', level: 'B1', usageZh: '提建议、给指令（注意 yo 无命令式）。' },
  { id: 'subjuntivo', nameEs: 'Presente de Subjuntivo', nameZh: '虚拟式现在时', level: 'B1', usageZh: '愿望、建议、情感和否定观点（quiero que..., es importante que...）。' },
];

export const VERB_BANK: VerbEntry[] = [
  {
    infinitive: 'hablar',
    zh: '说话 / 讲（语言）',
    group: '-ar',
    level: 'A1',
    forms: {
      presente: ['hablo', 'hablas', 'habla', 'hablamos', 'habláis', 'hablan'],
      perfecto: ['he hablado', 'has hablado', 'ha hablado', 'hemos hablado', 'habéis hablado', 'han hablado'],
      indefinido: ['hablé', 'hablaste', 'habló', 'hablamos', 'hablasteis', 'hablaron'],
      imperfecto: ['hablaba', 'hablabas', 'hablaba', 'hablábamos', 'hablabais', 'hablaban'],
      futuro_ir: ['voy a hablar', 'vas a hablar', 'va a hablar', 'vamos a hablar', 'vais a hablar', 'van a hablar'],
      imperativo: ['—', 'habla', 'hable', 'hablemos', 'hablad', 'hablen'],
      subjuntivo: ['hable', 'hables', 'hable', 'hablemos', 'habléis', 'hablen'],
    },
    exampleEs: 'Yo hablo chino y estoy aprendiendo español.',
    exampleZh: '我说中文，并且正在学西班牙语。',
  },
  {
    infinitive: 'comer',
    zh: '吃',
    group: '-er',
    level: 'A1',
    forms: {
      presente: ['como', 'comes', 'come', 'comemos', 'coméis', 'comen'],
      perfecto: ['he comido', 'has comido', 'ha comido', 'hemos comido', 'habéis comido', 'han comido'],
      indefinido: ['comí', 'comiste', 'comió', 'comimos', 'comisteis', 'comieron'],
      imperfecto: ['comía', 'comías', 'comía', 'comíamos', 'comíais', 'comían'],
      futuro_ir: ['voy a comer', 'vas a comer', 'va a comer', 'vamos a comer', 'vais a comer', 'van a comer'],
      imperativo: ['—', 'come', 'coma', 'comamos', 'comed', 'coman'],
      subjuntivo: ['coma', 'comas', 'coma', 'comamos', 'comáis', 'coman'],
    },
    exampleEs: 'En España comemos sobre las dos de la tarde.',
    exampleZh: '在西班牙我们大约下午两点吃午饭。',
  },
  {
    infinitive: 'vivir',
    zh: '居住 / 生活',
    group: '-ir',
    level: 'A1',
    forms: {
      presente: ['vivo', 'vives', 'vive', 'vivimos', 'vivís', 'viven'],
      perfecto: ['he vivido', 'has vivido', 'ha vivido', 'hemos vivido', 'habéis vivido', 'han vivido'],
      indefinido: ['viví', 'viviste', 'vivió', 'vivimos', 'vivisteis', 'vivieron'],
      imperfecto: ['vivía', 'vivías', 'vivía', 'vivíamos', 'vivíais', 'vivían'],
      futuro_ir: ['voy a vivir', 'vas a vivir', 'va a vivir', 'vamos a vivir', 'vais a vivir', 'van a vivir'],
      imperativo: ['—', 'vive', 'viva', 'vivamos', 'vivid', 'vivan'],
      subjuntivo: ['viva', 'vivas', 'viva', 'vivamos', 'viváis', 'vivan'],
    },
    exampleEs: '¿Dónde vivís vosotros ahora?',
    exampleZh: '你们现在住在哪里？',
  },
  {
    infinitive: 'ser',
    zh: '是（本质/身份）',
    group: 'irregular',
    level: 'A1',
    forms: {
      presente: ['soy', 'eres', 'es', 'somos', 'sois', 'son'],
      perfecto: ['he sido', 'has sido', 'ha sido', 'hemos sido', 'habéis sido', 'han sido'],
      indefinido: ['fui', 'fuiste', 'fue', 'fuimos', 'fuisteis', 'fueron'],
      imperfecto: ['era', 'eras', 'era', 'éramos', 'erais', 'eran'],
      futuro_ir: ['voy a ser', 'vas a ser', 'va a ser', 'vamos a ser', 'vais a ser', 'van a ser'],
      imperativo: ['—', 'sé', 'sea', 'seamos', 'sed', 'sean'],
      subjuntivo: ['sea', 'seas', 'sea', 'seamos', 'seáis', 'sean'],
    },
    exampleEs: 'Soy de China, pero mi marido es español.',
    exampleZh: '我来自中国，但我丈夫是西班牙人。',
  },
  {
    infinitive: 'estar',
    zh: '在 / 处于（位置/状态）',
    group: 'irregular',
    level: 'A1',
    forms: {
      presente: ['estoy', 'estás', 'está', 'estamos', 'estáis', 'están'],
      perfecto: ['he estado', 'has estado', 'ha estado', 'hemos estado', 'habéis estado', 'han estado'],
      indefinido: ['estuve', 'estuviste', 'estuvo', 'estuvimos', 'estuvisteis', 'estuvieron'],
      imperfecto: ['estaba', 'estabas', 'estaba', 'estábamos', 'estabais', 'estaban'],
      futuro_ir: ['voy a estar', 'vas a estar', 'va a estar', 'vamos a estar', 'vais a estar', 'van a estar'],
      imperativo: ['—', 'está', 'esté', 'estemos', 'estad', 'estén'],
      subjuntivo: ['esté', 'estés', 'esté', 'estemos', 'estéis', 'estén'],
    },
    exampleEs: 'Estoy muy contenta porque hoy hace sol.',
    exampleZh: '我非常开心，因为今天出太阳了。',
  },
  {
    infinitive: 'tener',
    zh: '有 / 拥有',
    group: 'irregular',
    level: 'A1',
    forms: {
      presente: ['tengo', 'tienes', 'tiene', 'tenemos', 'tenéis', 'tienen'],
      perfecto: ['he tenido', 'has tenido', 'ha tenido', 'hemos tenido', 'habéis tenido', 'han tenido'],
      indefinido: ['tuve', 'tuviste', 'tuvo', 'tuvimos', 'tuvisteis', 'tuvieron'],
      imperfecto: ['tenía', 'tenías', 'tenía', 'teníamos', 'teníais', 'tenían'],
      futuro_ir: ['voy a tener', 'vas a tener', 'va a tener', 'vamos a tener', 'vais a tener', 'van a tener'],
      imperativo: ['—', 'ten', 'tenga', 'tengamos', 'tened', 'tengan'],
      subjuntivo: ['tenga', 'tengas', 'tenga', 'tengamos', 'tengáis', 'tengan'],
    },
    exampleEs: 'Tenemos que comprar pan y fruta.',
    exampleZh: '我们得买面包和水果。',
  },
  {
    infinitive: 'ir',
    zh: '去',
    group: 'irregular',
    level: 'A1',
    forms: {
      presente: ['voy', 'vas', 'va', 'vamos', 'vais', 'van'],
      perfecto: ['he ido', 'has ido', 'ha ido', 'hemos ido', 'habéis ido', 'han ido'],
      indefinido: ['fui', 'fuiste', 'fue', 'fuimos', 'fuisteis', 'fueron'],
      imperfecto: ['iba', 'ibas', 'iba', 'íbamos', 'ibais', 'iban'],
      futuro_ir: ['voy a ir', 'vas a ir', 'va a ir', 'vamos a ir', 'vais a ir', 'van a ir'],
      imperativo: ['—', 've', 'vaya', 'vamos', 'id', 'vayan'],
      subjuntivo: ['vaya', 'vayas', 'vaya', 'vayamos', 'vayáis', 'vayan'],
    },
    exampleEs: 'Este fin de semana vamos a la playa.',
    exampleZh: '这个周末我们要去海边。',
  },
  {
    infinitive: 'hacer',
    zh: '做 / 制作',
    group: 'irregular',
    level: 'A1',
    forms: {
      presente: ['hago', 'haces', 'hace', 'hacemos', 'hacéis', 'hacen'],
      perfecto: ['he hecho', 'has hecho', 'ha hecho', 'hemos hecho', 'habéis hecho', 'han hecho'],
      indefinido: ['hice', 'hiciste', 'hizo', 'hicimos', 'hicisteis', 'hicieron'],
      imperfecto: ['hacía', 'hacías', 'hacía', 'hacíamos', 'hacíais', 'hacían'],
      futuro_ir: ['voy a hacer', 'vas a hacer', 'va a hacer', 'vamos a hacer', 'vais a hacer', 'van a hacer'],
      imperativo: ['—', 'haz', 'haga', 'hagamos', 'haced', 'hagan'],
      subjuntivo: ['haga', 'hagas', 'haga', 'hagamos', 'hagáis', 'hagan'],
    },
    exampleEs: '¿Qué has hecho hoy por la mañana?',
    exampleZh: '你今天早上做了什么？',
  },
  {
    infinitive: 'poder',
    zh: '能够 / 可以',
    group: 'irregular',
    level: 'A1',
    forms: {
      presente: ['puedo', 'puedes', 'puede', 'podemos', 'podéis', 'pueden'],
      perfecto: ['he podido', 'has podido', 'ha podido', 'hemos podido', 'habéis podido', 'han podido'],
      indefinido: ['pude', 'pudiste', 'pudo', 'pudimos', 'pudisteis', 'pudieron'],
      imperfecto: ['podía', 'podías', 'podía', 'podíamos', 'podíais', 'podían'],
      futuro_ir: ['voy a poder', 'vas a poder', 'va a poder', 'vamos a poder', 'vais a poder', 'van a poder'],
      subjuntivo: ['pueda', 'puedas', 'pueda', 'podamos', 'podáis', 'puedan'],
    },
    exampleEs: '¿Puedes repetir más despacio, por favor?',
    exampleZh: '请问你能说慢一点重复一遍吗？',
  },
  {
    infinitive: 'querer',
    zh: '想要 / 爱',
    group: 'irregular',
    level: 'A1',
    forms: {
      presente: ['quiero', 'quieres', 'quiere', 'queremos', 'queréis', 'quieren'],
      perfecto: ['he querido', 'has querido', 'ha querido', 'hemos querido', 'habéis querido', 'han querido'],
      indefinido: ['quise', 'quisiste', 'quiso', 'quisimos', 'quisisteis', 'quisieron'],
      imperfecto: ['quería', 'querías', 'quería', 'queríamos', 'queríais', 'querían'],
      futuro_ir: ['voy a querer', 'vas a querer', 'va a querer', 'vamos a querer', 'vais a querer', 'van a querer'],
      subjuntivo: ['quiera', 'quieras', 'quiera', 'queramos', 'queráis', 'quieran'],
    },
    exampleEs: 'Quiero que vengas a cenar con nosotros.',
    exampleZh: '我希望你来和我们一起吃晚饭。',
  },
  {
    infinitive: 'saber',
    zh: '知道 / 会（技能）',
    group: 'irregular',
    level: 'A2',
    forms: {
      presente: ['sé', 'sabes', 'sabe', 'sabemos', 'sabéis', 'saben'],
      perfecto: ['he sabido', 'has sabido', 'ha sabido', 'hemos sabido', 'habéis sabido', 'han sabido'],
      indefinido: ['supe', 'supiste', 'supo', 'supimos', 'supisteis', 'supieron'],
      imperfecto: ['sabía', 'sabías', 'sabía', 'sabíamos', 'sabíais', 'sabían'],
      futuro_ir: ['voy a saber', 'vas a saber', 'va a saber', 'vamos a saber', 'vais a saber', 'van a saber'],
      subjuntivo: ['sepa', 'sepas', 'sepa', 'sepamos', 'sepáis', 'sepan'],
    },
    exampleEs: '¿Sabes dónde está la farmacia más cercana?',
    exampleZh: '你知道最近的药店在哪里吗？',
  },
  {
    infinitive: 'decir',
    zh: '说 / 告诉',
    group: 'irregular',
    level: 'A2',
    forms: {
      presente: ['digo', 'dices', 'dice', 'decimos', 'decís', 'dicen'],
      perfecto: ['he dicho', 'has dicho', 'ha dicho', 'hemos dicho', 'habéis dicho', 'han dicho'],
      indefinido: ['dije', 'dijiste', 'dijo', 'dijimos', 'dijisteis', 'dijeron'],
      imperfecto: ['decía', 'decías', 'decía', 'decíamos', 'decíais', 'decían'],
      futuro_ir: ['voy a decir', 'vas a decir', 'va a decir', 'vamos a decir', 'vais a decir', 'van a decir'],
      imperativo: ['—', 'di', 'diga', 'digamos', 'decid', 'digan'],
      subjuntivo: ['diga', 'digas', 'diga', 'digamos', 'digáis', 'digan'],
    },
    exampleEs: '¿Cómo se dice esto en español?',
    exampleZh: '这个用西班牙语怎么说？',
  },
  {
    infinitive: 'venir',
    zh: '来',
    group: 'irregular',
    level: 'A2',
    forms: {
      presente: ['vengo', 'vienes', 'viene', 'venimos', 'venís', 'vienen'],
      perfecto: ['he venido', 'has venido', 'ha venido', 'hemos venido', 'habéis venido', 'han venido'],
      indefinido: ['vine', 'viniste', 'vino', 'vinimos', 'vinisteis', 'vinieron'],
      imperfecto: ['venía', 'venías', 'venía', 'veníamos', 'veníais', 'venían'],
      futuro_ir: ['voy a venir', 'vas a venir', 'va a venir', 'vamos a venir', 'vais a venir', 'van a venir'],
      imperativo: ['—', 'ven', 'venga', 'vengamos', 'venid', 'vengan'],
      subjuntivo: ['venga', 'vengas', 'venga', 'vengamos', 'vengáis', 'vengan'],
    },
    exampleEs: '¡Ven aquí un momento, mira esto!',
    exampleZh: '快过来一下，看这个！',
  },
  {
    infinitive: 'gustar',
    zh: '使……喜欢（特殊结构）',
    group: '-ar',
    level: 'A2',
    forms: {
      presente: ['me gusta/n', 'te gusta/n', 'le gusta/n', 'nos gusta/n', 'os gusta/n', 'les gusta/n'],
      indefinido: ['me gustó/aron', 'te gustó/aron', 'le gustó/aron', 'nos gustó/aron', 'os gustó/aron', 'les gustó/aron'],
      imperfecto: ['me gustaba/n', 'te gustaba/n', 'le gustaba/n', 'nos gustaba/n', 'os gustaba/n', 'les gustaba/n'],
    },
    exampleEs: 'Me gusta la paella y me encantan las tapas.',
    exampleZh: '我喜欢海鲜饭，而且超级喜欢西班牙小吃 tapas。',
  },
];
