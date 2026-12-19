export interface AlphabetItem {
  letter: string;
  name: string;
  ipa: string;
  example: string;
  exampleZh: string;
  tipZh: string;
  trickyForZh?: boolean;
}

export interface MinimalPairSet {
  id: string;
  titleEs: string;
  titleZh: string;
  difficulty: 'alta' | 'media';
  focusZh: string;
  articulationTipZh: string;
  pairs: {
    a: string;
    aZh: string;
    b: string;
    bZh: string;
  }[];
}

export const SPANISH_ALPHABET: AlphabetItem[] = [
  { letter: 'A', name: 'a', ipa: '/a/', example: 'amigo', exampleZh: '朋友', tipZh: '像汉语“啊”，口型固定不变，短促清晰。' },
  { letter: 'B', name: 'be', ipa: '/b ~ β/', example: 'bueno', exampleZh: '好', tipZh: '西语 B 和 V 发音相同！在词首类似不送气的“波”，在元音之间双唇不完全闭合。', trickyForZh: true },
  { letter: 'C', name: 'ce', ipa: '/k ~ θ/', example: 'casa / cine', exampleZh: '房子 / 电影院', tipZh: '在 a/o/u 前读 /k/（不送气“哥”）；在西班牙，在 e/i 前舌尖轻触上齿读 /θ/（咬舌音）。', trickyForZh: true },
  { letter: 'CH', name: 'che', ipa: '/tʃ/', example: 'chico', exampleZh: '男孩', tipZh: '类似汉语“吃”，但舌位更靠前、更短促。' },
  { letter: 'D', name: 'de', ipa: '/d ~ ð/', example: 'día / lado', exampleZh: '天 / 旁边', tipZh: '词首是浊音“的”（声带振动）；元音之间舌尖轻触上齿背，非常柔软，接近英语 this。', trickyForZh: true },
  { letter: 'E', name: 'e', ipa: '/e/', example: 'español', exampleZh: '西班牙语', tipZh: '嘴角微向两侧拉开，不要滑向 ei（不要读成汉语“诶”）。' },
  { letter: 'F', name: 'efe', ipa: '/f/', example: 'fácil', exampleZh: '容易', tipZh: '与汉语“夫”相同，上齿轻触下唇吹气。' },
  { letter: 'G', name: 'ge', ipa: '/ɡ ~ x/', example: 'gato / gente', exampleZh: '猫 / 人们', tipZh: '在 a/o/u 前读浊音 /ɡ/；在 e/i 前读小舌擦音 /x/（像喝水清嗓子的“赫”）。', trickyForZh: true },
  { letter: 'H', name: 'hache', ipa: '∅ (muda)', example: 'hola', exampleZh: '你好', tipZh: '西语字母 H 永远不发音！hola 直接读 /ˈola/。', trickyForZh: true },
  { letter: 'I', name: 'i', ipa: '/i/', example: 'isla', exampleZh: '岛屿', tipZh: '与汉语“衣”相同，嘴唇扁平，干净利落。' },
  { letter: 'J', name: 'jota', ipa: '/x/', example: 'jamón', exampleZh: '火腿', tipZh: '西班牙语中摩擦明显，喉咙深处发“赫”，比汉语 h 更用力。', trickyForZh: true },
  { letter: 'K', name: 'ka', ipa: '/k/', example: 'kilo', exampleZh: '公斤', tipZh: '只用于外来词，读不送气 /k/。' },
  { letter: 'L', name: 'ele', ipa: '/l/', example: 'leche', exampleZh: '牛奶', tipZh: '舌尖轻抵上齿龈，清晰明亮。注意不要与 R 混淆！', trickyForZh: true },
  { letter: 'LL', name: 'elle', ipa: '/ʝ/', example: 'llave', exampleZh: '钥匙', tipZh: '现代西班牙多数地区读类似汉语“耶”的浊擦音（yeísmo）。' },
  { letter: 'M', name: 'eme', ipa: '/m/', example: 'madre', exampleZh: '母亲', tipZh: '与汉语“摸”相同。' },
  { letter: 'N', name: 'ene', ipa: '/n/', example: 'noche', exampleZh: '夜晚', tipZh: '与汉语“呢”相同，注意词尾 -n 不要发成后鼻音 -ng。' },
  { letter: 'Ñ', name: 'eñe', ipa: '/ɲ/', example: 'niño', exampleZh: '小孩', tipZh: '西语标志性字母！舌面紧贴硬腭，像把“ni + a”压成一拍，类似“捏”的声母。', trickyForZh: true },
  { letter: 'O', name: 'o', ipa: '/o/', example: 'ojo', exampleZh: '眼睛', tipZh: '双唇拢圆固定，不要滑成 ou（不要发成汉语“欧”）。' },
  { letter: 'P', name: 'pe', ipa: '/p/', example: 'pan', exampleZh: '面包', tipZh: '不送气清音！更接近汉语拼音的 b（而不是 p）。', trickyForZh: true },
  { letter: 'Q', name: 'cu', ipa: '/k/', example: 'queso', exampleZh: '奶酪', tipZh: '永远写成 qu + e/i，其中的 u 不发音，读不送气 /k/。' },
  { letter: 'R', name: 'ere', ipa: '/ɾ ~ r/', example: 'caro', exampleZh: '贵', tipZh: '单元音间是“单击颤音”——舌尖轻弹一下上齿龈，像英语美音 butter 里的 t。', trickyForZh: true },
  { letter: 'RR', name: 'erre doble', ipa: '/r/', example: 'perro', exampleZh: '狗', tipZh: '“大舌颤音”！放松舌尖，用气流连续震动 2–4 次。词首单 r 也要发大舌音（如 rojo）。', trickyForZh: true },
  { letter: 'S', name: 'ese', ipa: '/s/', example: 'sol', exampleZh: '太阳', tipZh: '在西班牙中北部，舌尖略微后翘，带一点轻微的“嘶-诗”之间的音色。' },
  { letter: 'T', name: 'te', ipa: '/t/', example: 'taza', exampleZh: '杯子', tipZh: '不送气清音，舌尖抵住上齿背，更接近汉语拼音 d。', trickyForZh: true },
  { letter: 'U', name: 'u', ipa: '/u/', example: 'uno', exampleZh: '一', tipZh: '与汉语“乌”相同，嘴唇更圆更紧。' },
  { letter: 'V', name: 'uve', ipa: '/b ~ β/', example: 'vino', exampleZh: '葡萄酒', tipZh: '西语中 V 和 B 完全同音！不要像英语那样咬下唇发 /v/。', trickyForZh: true },
  { letter: 'W', name: 'uve doble', ipa: '/w ~ b/', example: 'wifi', exampleZh: 'WiFi', tipZh: '仅用于外来词，通常读 /w/ 或 /b/。' },
  { letter: 'X', name: 'equis', ipa: '/ks/', example: 'taxi', exampleZh: '出租车', tipZh: '词中通常读 /ks/；词首读 /s/。' },
  { letter: 'Y', name: 'i griega / ye', ipa: '/ʝ ~ i/', example: 'yo / y', exampleZh: '我 / 和', tipZh: '独立成词 y（和）读 /i/；在元音前读 /ʝ/（与 ll 相同）。' },
  { letter: 'Z', name: 'zeta', ipa: '/θ/', example: 'zapato', exampleZh: '鞋子', tipZh: '在西班牙读咬舌音 /θ/（舌尖放在上下齿之间轻吹气）。', trickyForZh: true },
];

export const MINIMAL_PAIR_SETS: MinimalPairSet[] = [
  {
    id: 'r-vs-rr',
    titleEs: 'R simple vs RR múltiple',
    titleZh: '单击颤音 R 与大舌颤音 RR',
    difficulty: 'alta',
    focusZh: '西班牙语中 R 和 RR 能区分完全不同的词义！',
    articulationTipZh: '发单 r (/ɾ/) 时舌尖轻弹一次上齿龈（不要卷成汉语 r！）；发 rr (/r/) 时舌尖放松平放上齿龈后方，靠气流连续振动。可先连读 "t-d-t-d" 找弹性感觉。',
    pairs: [
      { a: 'pero', aZh: '但是', b: 'perro', bZh: '狗' },
      { a: 'caro', aZh: '贵的', b: 'carro', bZh: '车（口语）' },
      { a: 'cero', aZh: '零', b: 'cerro', bZh: '小山丘' },
      { a: 'ahora', aZh: '现在', b: 'ahorra', bZh: '攒钱（第三人称）' },
    ],
  },
  {
    id: 'r-vs-l',
    titleEs: 'R vs L',
    titleZh: '颤音 R 与边音 L',
    difficulty: 'alta',
    focusZh: '中国学习者最容易把单 r 和 l 读混，导致意思改变。',
    articulationTipZh: '发 L 时舌尖稳定抵住上齿龈，气流从舌两侧流出；发单 R 时舌尖像小锤子一样“敲一下就立刻弹开”。',
    pairs: [
      { a: 'pelo', aZh: '头发', b: 'pero', bZh: '但是' },
      { a: 'calo', aZh: '渗透', b: 'caro', bZh: '贵的' },
      { a: 'mal', aZh: '不好', b: 'mar', bZh: '大海' },
      { a: 'sal', aZh: '盐', b: 'sar', bZh: '（音节对比）' },
    ],
  },
  {
    id: 'c-z-vs-s',
    titleEs: 'C/Z (/θ/) vs S (/s/) en España',
    titleZh: '西班牙咬舌音 C/Z 与 S 对比',
    difficulty: 'media',
    focusZh: '西班牙语（半岛标准音）严格区分 ce/ci/z (/θ/) 和 s (/s/)。',
    articulationTipZh: '发 ce/ci/z 时舌尖轻轻探出上下齿之间，像吹出英语 think 的 th；发 s 时舌尖留在牙齿后面。',
    pairs: [
      { a: 'casa', aZh: '房子', b: 'caza', bZh: '狩猎' },
      { a: 'ciento', aZh: '一百', b: 'siento', bZh: '我感到/抱歉' },
      { a: 'ves', aZh: '你看见', b: 'vez', bZh: '次/回' },
      { a: 'cocer', aZh: '煮', b: 'coser', bZh: '缝' },
    ],
  },
  {
    id: 'p-b-t-d',
    titleEs: 'P/T/K (sordas) vs B/D/G (sonoras)',
    titleZh: '清辅音不送气 P/T/K 与浊辅音 B/D/G',
    difficulty: 'alta',
    focusZh: '汉语按“送气/不送气”区分 p/b、t/d、k/g；西语按“声带是否振动”区分！',
    articulationTipZh: '把纸放在嘴前：发西语 p、t、k 时纸几乎不动（不送气，听感接近拼音 b、d、g）；发西语 b、d、g 时把手放在喉咙上，要提前感到明显声带振动。',
    pairs: [
      { a: 'pata', aZh: '爪子/腿', b: 'bata', bZh: '晨袍/工作服' },
      { a: 'tía', aZh: '姑姑/阿姨', b: 'día', bZh: '天/日子' },
      { a: 'cala', aZh: '小海湾', b: 'gala', bZh: '盛装晚会' },
      { a: 'beso', aZh: '亲吻', b: 'peso', bZh: '重量/比索' },
    ],
  },
  {
    id: 'j-g-h',
    titleEs: 'J / G(e,i) vs H muda',
    titleZh: '小舌擦音 J/G 与静音 H',
    difficulty: 'media',
    focusZh: 'H 永远静音；J 和 ge/gi 在西班牙发音带强烈喉部摩擦。',
    articulationTipZh: '想象冬天对着镜子哈气，但把气流集中到小舌处制造轻微“沙沙”的摩擦声。不要把 hola 读成“吼啦”。',
    pairs: [
      { a: 'hola', aZh: '你好（静音 H）', b: 'jota', bZh: '字母 J / 霍塔舞' },
      { a: 'ojo', aZh: '眼睛', b: 'oso', bZh: '熊' },
      { a: 'gente', aZh: '人们', b: 'ente', bZh: '存在物' },
      { a: 'hijo', aZh: '儿子', b: 'higo', bZh: '无花果' },
    ],
  },
  {
    id: 'enie-vs-n',
    titleEs: 'Ñ vs N',
    titleZh: '腭化鼻音 Ñ 与 N',
    difficulty: 'media',
    focusZh: '波浪线 ~ 不是装饰，Ñ 是完全独立的字母。',
    articulationTipZh: '发 Ñ 时舌中部整片贴紧上腭，而不是舌尖碰齿龈，声音像把“ni”和后面的元音融为一拍。',
    pairs: [
      { a: 'ano', aZh: '（解剖词）', b: 'año', bZh: '年' },
      { a: 'mono', aZh: '猴子/可爱', b: 'moño', bZh: '发髻' },
      { a: 'suena', aZh: '响起', b: 'sueña', bZh: '做梦（他/她）' },
      { a: 'nina', aZh: '妮娜（人名）', b: 'niña', bZh: '小女孩' },
    ],
  },
  {
    id: 'tilde-stress',
    titleEs: 'Acento prosódico (tilde)',
    titleZh: '重音位置决定词义',
    difficulty: 'alta',
    focusZh: '西语没有汉语四声，但重音音节必须更响亮、略长且音高稍升。',
    articulationTipZh: '有重音符号 (á é í ó ú) 的音节一定要重读！比如“我工作”trabajo 重音在 -ba-，“他工作了”trabajó 重音在 -jó。',
    pairs: [
      { a: 'hablo', aZh: '我说（现在时）', b: 'habló', bZh: '他说了（过去时）' },
      { a: 'papa', aZh: '土豆', b: 'papá', bZh: '爸爸' },
      { a: 'esta', aZh: '这个（阴性）', b: 'está', bZh: '在/处于' },
      { a: 'sí', aZh: '是的', b: 'si', bZh: '如果' },
    ],
  },
  {
    id: 'b-vs-v',
    titleEs: 'B = V (Betacismo)',
    titleZh: '西语中 B 与 V 完全同音',
    difficulty: 'media',
    focusZh: '英语母语者常误把 V 读成咬唇音 /v/，其实在西语中两者一模一样！',
    articulationTipZh: '记住口诀：“B 和 V 在西语里是一家”。词首及 m/n 后读双唇音 /b/，元音之间双唇虚掩让气流轻轻透出 /β/。',
    pairs: [
      { a: 'baca', aZh: '车顶行李架', b: 'vaca', bZh: '奶牛（同音！）' },
      { a: 'tubo', aZh: '管子', b: 'tuvo', bZh: '他/她有过（同音！）' },
      { a: 'bello', aZh: '美丽的', b: 'vello', bZh: '细毛（同音！）' },
      { a: 'vino', aZh: '葡萄酒', b: 'bebo', bZh: '我喝' },
    ],
  },
];
