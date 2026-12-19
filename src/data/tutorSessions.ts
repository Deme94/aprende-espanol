import type { TutorSession } from '../types/curriculum';
import { EXTRA_TUTOR_SESSIONS } from './tutorSessionsExtra';

export const TUTOR_SESSIONS: TutorSession[] = [
  {
    unitId: 'a0-u1',
    level: 'A0',
    titleEs: 'Pronunciación viva: vocales, R/RR, C/Z, J y Ñ',
    titleZh: '语音实战：纯元音、大舌颤音与西班牙咬舌音',
    estimatedMinutes: 12,
    studentBriefZh:
      '不用紧张！今天的目标只是轻松跟你的西班牙语老师一起听音、模仿和开口读准第一批高频词。把重点放在 5 个不变形的纯元音和重音位置上，先求清楚，不求快。',
    studentBriefEs:
      'Hoy el objetivo es disfrutar leyendo en voz alta y entrenando el oído con sonidos reales del español de España.',
    usefulPhrases: [
      { es: '¿Puedes repetir más despacio?', zh: '你能说慢一点再重复一遍吗？' },
      { es: '¿Cómo se pronuncia esto?', zh: '这个词怎么读？' },
      { es: '¿Lo he dicho bien?', zh: '我刚才读对了吗？' },
      { es: 'Un café con leche, por favor.', zh: '请给我一杯牛奶咖啡。' },
    ],
    warmUpQuestions: [
      {
        qEs: 'Lee en voz alta: "hola, casa, café, música, amigo". ¿Dónde está la sílaba más fuerte?',
        expectedHintEs: 'o-la / ca-sa / ca-FÉ / MÚ-si-ca / a-MI-go',
        focusZh: '检查 H 是否完全静音、元音是否短促不滑音、重音位置是否准确。',
      },
      {
        qEs: 'Repite después de mí estos pares: "pero / perro", "pelo / pero", "casa / caza".',
        expectedHintEs: 'Distinción clara r/rr, l/r y s/θ.',
        focusZh: '训练耳朵和舌尖区分西班牙语最关键的三组最小对立词。',
      },
      {
        qEs: '¿Qué sonido tiene la letra "V" en "vino" y la "J" en "jamón"?',
        expectedHintEs: 'B=V (bilabial); J fuerte en garganta (/x/).',
        focusZh: '确认没有把 V 读成英语咬唇音，J 要有西班牙式的轻微喉擦音。',
      },
      {
        qEs: 'Escucha estas 3 palabras y dime cuál lleva tilde: "hablo / habló / papa / papá / esta / está".',
        expectedHintEs: 'habló, papá, está (última sílaba fuerte).',
        focusZh: '锻炼听辨重音位置的能力——这在过去时和现在时中至关重要！',
      },
    ],
    roleplay: {
      scenarioEs: 'En una cafetería española leyendo la carta en voz alta',
      scenarioZh: '在西班牙咖啡馆大声念菜单并点单',
      studentRoleEs: 'Cliente que pide café, agua y una tapa leyendo palabras con r, j, ñ y z.',
      studentRoleZh: '客人：用清楚的发音念出你想点的咖啡、水和西班牙小吃。',
      teacherRoleEs: 'Camarero simpático que pregunta para confirmar los sonidos (ej. "¿Jamón o limón?").',
      teacherPrompts: [
        '¡Hola! Buenos días. ¿Qué te pongo hoy?',
        '¿El café solo, cortado o con leche? ¿Y el agua fría o del tiempo?',
        '¿Te apetece un pincho de tortilla o un poco de jamón?',
        'Dime una palabra que te cueste pronunciar y la practicamos tres veces juntos.',
      ],
    },
    watchOutForChineseLearners: [
      '把 P/T/K 读成汉语强送气音（pán 喷气）：示范“拿张纸放嘴前，发西语 pan 纸几乎不动”，并温柔重复正确读音让她模仿。',
      '把 V 读成英语咬唇音 /v/，或把 H 读成汉语 h（"吼啦"）：提醒 B=V 一模一样，H 永远透明不发音。',
      '用“汉语四声”死记单词音高：用“拍手打节奏”的方式练重音（ca-sa = 强-弱；ca-fé = 弱-强），不要固定在某一声调。',
    ],
    realLifeChallengeEs:
      'Hoy pide un café o agua en español (o en casa al marido) marcando bien las vocales y el acento de "café" y "por favor".',
    realLifeChallengeZh:
      '今天在咖啡馆或家里，用纯正西语元音和重音点一杯咖啡或一杯水（"Un café con leche / un vaso de agua, por favor"）。',
    rubricCriteria: [
      { id: 'vowels', labelEs: 'Vocales puras y H muda', labelZh: '五个纯元音清晰不滑音，H 保持静音' },
      { id: 'stress', labelEs: 'Acento prosódico correcto', labelZh: '能听辨并读准常见词的重音位置' },
      { id: 'consonants', labelEs: 'Intenta R/RR, C/Z, J y Ñ', labelZh: '主动区分 r/l、c/z、j 和 ñ 的发音技巧' },
    ],
  },
  {
    unitId: 'a0-u2',
    level: 'A0',
    titleEs: 'Saludos, cortesía y compras con euros',
    titleZh: '问候礼仪、道别与欧元报价实战',
    estimatedMinutes: 12,
    studentBriefZh:
      '本节重点是练“脱口而出”的反应速度！听到不同时间段的问候立刻回应，并快速听懂 0–100 的价格。',
    studentBriefEs:
      'Practica responder con naturalidad a saludos y precios reales en euros sin traducir mentalmente.',
    usefulPhrases: [
      { es: 'Muy bien, ¿y tú?', zh: '很好，你呢？' },
      { es: 'Perdón, ¿cuánto es?', zh: '不好意思，多少钱？' },
      { es: 'Con tarjeta, por favor.', zh: '请刷卡。' },
      { es: '¡Vale, hasta luego!', zh: '好的，回头见！' },
    ],
    warmUpQuestions: [
      {
        qEs: 'Son las 13:00 en España (antes de comer). ¿Qué saludo dices? ¿Y a las 17:00? ¿Y a las 22:00?',
        expectedHintEs: 'Buenos días / Buenas tardes / Buenas noches.',
        focusZh: '巩固西班牙作息时间段以及 buenos / buenas 的阴阳性配合。',
      },
      {
        qEs: 'Si te digo "¡Muchas gracias!", ¿qué me respondes?',
        expectedHintEs: 'De nada. / ¡A ti!',
        focusZh: '让礼貌回应成为条件反射。',
      },
      {
        qEs: 'Dime en español estos números rápidos: 15, 21, 35, 50, 78, 100.',
        expectedHintEs: 'quince, veintiuno, treinta y cinco, cincuenta, setenta y ocho, cien.',
        focusZh: '特别检查 15 (quince) 和 50 (cincuenta) 是否混淆。',
      },
      {
        qEs: 'Te digo 3 precios en voz alta (2,50 € / 14,80 € / 62,15 €). Escríbelos o dímelos en número.',
        expectedHintEs: 'Comprensión auditiva rápida de euros y céntimos.',
        focusZh: '真实购物中最难的是“瞬间听懂报出的价格”。',
      },
    ],
    roleplay: {
      scenarioEs: 'En la panadería del barrio comprando el desayuno',
      scenarioZh: '在社区面包店买早餐并刷卡结账',
      studentRoleEs: 'Cliente que saluda, pide pan y dos dulces, pregunta el precio y paga.',
      studentRoleZh: '顾客：打招呼、买法棍和牛角包、问价并决定刷卡或付现。',
      teacherRoleEs: 'Dependiente/a que cambia los precios y pregunta "¿algo más?" y "¿tarjeta o efectivo?".',
      teacherPrompts: [
        '¡Buenos días! ¿Qué va a ser hoy?',
        'Aquí tienes. ¿Te pongo algo más?',
        'Son siete euros con quince céntimos. ¿Con tarjeta o en efectivo?',
        '¡Gracias! Toma tu ticket. ¡Que tengas buen día!',
      ],
    },
    watchOutForChineseLearners: [
      '把 buenos días 说成 *buenas días：记住 el día 是阳性复数，永远是 buenos días。',
      '15 (quince) 与 50 (cincuenta)、60 (sesenta) 与 70 (setenta) 易听混：在白纸上先写数字快速切换抽测。',
      '习惯说 "un euro" 还是 "*uno euro"：提醒名词前去掉 -o（un euro, veintiún euros）。',
    ],
    realLifeChallengeEs:
      'La próxima vez que compréis algo, deja que ella salude, pregunte "¿Cuánto es?" y diga "Con tarjeta, gracias" y "¡Hasta luego!".',
    realLifeChallengeZh:
      '下次你们一起买面包或超市结账时，由她负责开口打招呼、问多少钱、说刷卡和道别！',
    rubricCriteria: [
      { id: 'greetings', labelEs: 'Saludos según la hora española', labelZh: '能根据西班牙时间段准确问候与道别' },
      { id: 'numbers', labelEs: 'Entiende precios 0–100', labelZh: '能听懂并说出常见欧元价格' },
      { id: 'courtesy', labelEs: 'Usa por favor, gracias y vale', labelZh: '自然运用 por favor, gracias, de nada 和 vale' },
    ],
  },
  {
    unitId: 'a1-u1',
    level: 'A1',
    titleEs: 'Presentarse con naturalidad y juego de género',
    titleZh: '自然自我介绍与名词阴阳性快问快答',
    estimatedMinutes: 14,
    studentBriefZh:
      '想象你在西班牙参加一场朋友聚会，第一次见到他的朋友或家人。不用背稿子，用 ser、vivir、trabajar 简单自然地介绍自己！',
    studentBriefEs:
      'Preséntate como en una cena con amigos españoles y practica el género de objetos reales.',
    usefulPhrases: [
      { es: 'Encantada de conocerte.', zh: '很高兴认识你。（女生说 encantada）' },
      { es: 'Soy de China, pero vivo en...', zh: '我来自中国，但现在住在……' },
      { es: 'Me dedico a... / Soy...', zh: '我的工作是……' },
      { es: '¿Cómo se dice esto en español?', zh: '这个用西班牙语怎么说？' },
    ],
    warmUpQuestions: [
      {
        qEs: 'Preséntate en 4 frases: nombre, de dónde eres, dónde vives ahora y a qué te dedicas.',
        expectedHintEs: 'Me llamo... Soy china, de... Vivo en... Soy/Trabajo...',
        focusZh: '检查 ser 变位是否正确，以及职业前是否误加了 un/una。',
      },
      {
        qEs: 'Ahora preséntame a mí (tu marido) y a tus padres usando "es" y "son".',
        expectedHintEs: 'Él es español... Mis padres son de...',
        focusZh: '练习第三人称单数 (es) 和复数 (son) 的自然切换。',
      },
      {
        qEs: 'Juego rápido de género: señalo 5 cosas de casa y dime si llevan "el" o "la" (ej. la mesa, el libro, la llave, el teléfono, la mano).',
        expectedHintEs: 'el problema, la mano, la ciudad, el día, las llaves.',
        focusZh: '强化把冠词和名词绑在一起记忆的习惯。',
      },
      {
        qEs: '¿Qué es "vosotros"? Pregúntanos a mí y a un amigo de dónde somos.',
        expectedHintEs: '¿De dónde sois vosotros?',
        focusZh: '熟悉西班牙本土最常用的 vosotros 变位 (sois)。',
      },
    ],
    roleplay: {
      scenarioEs: 'Conociendo a una amiga española en una terraza',
      scenarioZh: '在露天咖啡座认识一位新朋友',
      studentRoleEs: 'Tú misma presentándote y haciendo al menos 2 preguntas de vuelta.',
      studentRoleZh: '做你自己：介绍自己，并反问对方至少 2 个问题（名字、哪里人、做什么）。',
      teacherRoleEs: 'Una persona española muy simpática que hace preguntas sencillas de seguimiento.',
      teacherPrompts: [
        '¡Hola! Qué ilusión conocerte. Yo soy Marta, amiga de tu marido. ¿Cómo te llamas?',
        '¡Encantada! ¿De qué ciudad de China eres? ¿Vives aquí desde hace mucho?',
        '¿Te gusta vivir aquí? ¿Eres estudiante o trabajas?',
        'Oye, y tus amigos, ¿son también de China o de España?',
      ],
    },
    watchOutForChineseLearners: [
      '介绍职业误加不定冠词（*Soy una diseñadora）：用“复述法 (recasting)”轻声纠正：“¡Ah, qué bien, eres diseñadora!”。',
      '女性说话误用阳性结尾（*Encantado / *Estoy cansado）：温和提醒“¡Encantada con -a!”。',
      '遗漏名词前的冠词（*Tengo libro）：提醒西语名词极少“裸奔”，一定要带 el/la/un/una。',
    ],
    realLifeChallengeEs:
      'Manda un audio de 15 segundos en español a un familiar o amigo español presentándote sin leer notas.',
    realLifeChallengeZh:
      '给一位西班牙朋友或家人发一条 15 秒的西语语音，不看笔记自然做自我介绍！',
    rubricCriteria: [
      { id: 'ser', labelEs: 'Usa soy/eres/es/somos/sois/son sin fallos graves', labelZh: '能正确切换 ser 的不同人称变位' },
      { id: 'gender', labelEs: 'Concordancia de género en encantada y artículos', labelZh: '注意阴阳性一致（encantada、常见词 el/la）' },
      { id: 'interaction', labelEs: 'Hace preguntas para mantener la charla', labelZh: '能反问对方 ¿Y tú? / ¿De dónde eres? 推动对话' },
    ],
  },
  {
    unitId: 'a1-u2',
    level: 'A1',
    titleEs: 'Tour por casa y el barrio (SER, ESTAR y HAY)',
    titleZh: '家庭介绍与家里/街区导览（ser / estar / hay）',
    estimatedMinutes: 15,
    studentBriefZh:
      '这是 A1 最重要的分水岭！今天带你的西班牙语老师“参观”一下家或街区，只要分清“本质用 ser、位置状态用 estar、存在用 hay”，就彻底通关了。',
    studentBriefEs:
      'Haz de guía de tu casa y de tu barrio combinando ser, estar, hay y el vocabulario de familia.',
    usefulPhrases: [
      { es: 'En mi barrio hay...', zh: '在我家这片街区有……' },
      { es: 'El metro está al lado de...', zh: '地铁站在……旁边。' },
      { es: 'Tiene ... años y es muy...', zh: '他/她今年……岁，性格非常……' },
      { es: 'Hoy estoy muy contenta / un poco cansada.', zh: '今天我很开心 / 有点累。' },
    ],
    warmUpQuestions: [
      {
        qEs: 'Háblame de 3 personas de tu familia: ¿cuántos años tienen y dónde viven?',
        expectedHintEs: 'Mi madre tiene... años y vive en...',
        focusZh: '确认说年龄用 tener（绝不说 *es 50 años），物主词用 mis padres（复数）。',
      },
      {
        qEs: '¿Cómo estás hoy? ¿Y cómo eres tú de carácter?',
        expectedHintEs: 'Hoy estoy contenta/cansada. Soy tranquila/simpática.',
        focusZh: '最经典对比：estado temporal (estar) vs personalidad (ser)。',
      },
      {
        qEs: '¿Qué hay en tu barrio? Dime 3 sitios y dónde están exactamente.',
        expectedHintEs: 'Hay un parque... El parque está detrás de...',
        focusZh: '检查能否先用 hay 引入新地点，再用 está 说明它的位置！',
      },
      {
        qEs: 'Pregúntame dónde están 2 cosas en esta habitación (ej. tus llaves o tu móvil).',
        expectedHintEs: '¿Dónde están las llaves? / ¿Dónde está mi móvil?',
        focusZh: '练习 está（单数）与 están（复数）的搭配。',
      },
    ],
    roleplay: {
      scenarioEs: 'Enseñando nuestro piso y barrio a un invitado',
      scenarioZh: '带客人参观我们的家并介绍周边生活设施',
      studentRoleEs: 'Anfitriona que explica qué hay en el piso/barrio y dónde están los sitios clave.',
      studentRoleZh: '女主人：介绍家里和附近有什么（hay）、它们在哪（estar）以及街区特点（ser）。',
      teacherRoleEs: 'Invitado curioso que pregunta por el supermercado, el metro, las farmacias y tu familia.',
      teacherPrompts: [
        '¡Qué piso tan bonito! ¿Cómo es el barrio, tranquilo o ruidoso?',
        '¿Hay algún supermercado o buena panadería cerca?',
        '¿Y dónde está la parada de metro más cercana?',
        'Oye, ¿dónde está el baño? Y ¿cómo se llama esta foto de tu familia?',
      ],
    },
    watchOutForChineseLearners: [
      '用 *soy 30 años 表达年龄：立刻用微笑提示“Tengo treinta años! En español la edad se tiene”。',
      '混用 hay 和 está（*Aquí está un parque / *El metro hay aquí）：画个小诀窍：“un/una/dos → hay；el/la/mi → está”。',
      '忘记 de + el 必须缩写成 del（*al lado de el parque → al lado del parque）。',
    ],
    realLifeChallengeEs:
      'Describe en 4 frases de voz cómo es el lugar donde estás ahora usando al menos una vez ser, estar y hay.',
    realLifeChallengeZh:
      '用 4 句口语描述你现在所处的房间或街区，确保同时用上 ser、estar 和 hay 各一次。',
    rubricCriteria: [
      { id: 'age', labelEs: 'Expresa edad con tener y posesivos plurales', labelZh: '用 tener 说年龄，物主词单复数正确' },
      { id: 'triad', labelEs: 'Distingue ser, estar y hay al describir', labelZh: '能清楚区分 ser、estar 和 hay' },
      { id: 'location', labelEs: 'Usa cerca/lejos/al lado del', labelZh: '正确使用方位词和 del 缩写' },
    ],
  },
  {
    unitId: 'a1-u3',
    level: 'A1',
    titleEs: 'Rutina diaria, horas y planes de la semana',
    titleZh: '日常作息、看时间与本周安排',
    estimatedMinutes: 14,
    studentBriefZh:
      '把你真实的一天用西语说出来，再和老师一起用西班牙人的习惯约本周的见面或吃饭时间！',
    studentBriefEs:
      'Compara los horarios de China y España y organiza la semana con verbos irregulares clave.',
    usefulPhrases: [
      { es: 'Normalmente como a las...', zh: '我通常……点吃午饭。' },
      { es: 'Los martes voy a...', zh: '我每周二去……。' },
      { es: '¿A qué hora quedamos?', zh: '我们几点见？' },
      { es: '¿Puedes ayudarme un segundo?', zh: '你能帮我一下吗？' },
    ],
    warmUpQuestions: [
      {
        qEs: '¿A qué hora comes y cenas en España comparando con China?',
        expectedHintEs: 'En China comemos a las doce y aquí como a las dos.',
        focusZh: '熟练运用规则动词现在时以及 desayunar / comer / cenar 的西班牙用法。',
      },
      {
        qEs: '¿Qué haces un día normal por la mañana y por la tarde? (mínimo 4 verbos)',
        expectedHintEs: 'Estudio, trabajo, escucho música, cocino, leo...',
        focusZh: '检查第一人称 -o 词尾和流畅度。',
      },
      {
        qEs: 'Te digo 3 horas difíciles: 1:30, 5:45, 8:15. Dímelas en español.',
        expectedHintEs: 'Es la una y media / Son las seis menos cuarto / Son las ocho y cuarto.',
        focusZh: '巩固单数 Es la una 和 menos cuarto（差一刻）。',
      },
      {
        qEs: '¿Qué día quieres hacer algo especial esta semana? Usa "ir", "querer" o "poder".',
        expectedHintEs: 'El viernes quiero ir al cine / el sábado puedo quedar.',
        focusZh: '检验四个高频不规则动词和星期前的定冠词 el/los。',
      },
    ],
    roleplay: {
      scenarioEs: 'Organizando la agenda de la semana por WhatsApp (en voz alta)',
      scenarioZh: '面对面模拟 WhatsApp 约本周吃饭、逛街或去公园',
      studentRoleEs: 'Persona con algunos ratos ocupados que negocia hora y día usando quedar.',
      studentRoleZh: '日程有点满的朋友：用时间表达协商见面的具体星期和几点。',
      teacherRoleEs: 'Amigo/a que propone planes que chocan un poco para practicar "¿puedes?" y horarios.',
      teacherPrompts: [
        '¡Hola! ¿Qué haces este miércoles por la tarde? ¿Quieres tomar un café?',
        'Vaya, ¿y el viernes a las cinco y media?',
        'Perfecto, entonces quedamos el sábado a la una y media para comer. ¿Te va bien?',
        'Oye, ¿puedes llegar quince minutos antes? Nos vemos en la plaza.',
      ],
    },
    watchOutForChineseLearners: [
      '说“一点半”误用 *Son la una y media → 提醒一点永远是单数：Es la una y media。',
      '星期几前面忘加冠词（*Sábado voy a la playa → El sábado voy a la playa）。',
      '中文习惯说“吃午饭”用 *comer mediodía，提示西班牙语说 comer（午饭）和 cenar（晚饭）就足够啦！',
    ],
    realLifeChallengeEs:
      'Decid en español esta noche a qué hora vais a cenar mañana y qué planes tenéis el sábado.',
    realLifeChallengeZh:
      '今晚用西语讨论并敲定明天几点吃晚饭，以及这周六的具体计划（包括时间和地点）。',
    rubricCriteria: [
      { id: 'regulars', labelEs: 'Conjuga verbos regulares en presente', labelZh: '规则动词现在时能准确变位' },
      { id: 'time', labelEs: 'Dice y entiende horas (y media / menos cuarto)', labelZh: '能听懂并说出几点几分和星期几' },
      { id: 'irregulars', labelEs: 'Usa ir, hacer, querer y poder', labelZh: '自然使用 ir, hacer, querer, poder 约见面' },
    ],
  },
  {
    unitId: 'a1-u4',
    level: 'A1',
    titleEs: 'Día real en España: bar de tapas, tienda y direcciones',
    titleZh: '西班牙生活实战：酒吧点单、试衣服与问路',
    estimatedMinutes: 15,
    studentBriefZh:
      '今天来一场超真实的“外出模拟”！先在西班牙小馆点完午市套餐和买单，再去服装店问尺码，最后听懂路人的方向指引。',
    studentBriefEs:
      'Completa 3 micro-escenas de supervivencia real en España: restaurante, tienda y calle.',
    usefulPhrases: [
      { es: 'De primero quiero... y de segundo...', zh: '头盘我想要……主菜要……。' },
      { es: '¿Me la puedo probar? / Me la llevo.', zh: '我可以试穿吗？/ 我买了。' },
      { es: 'La cuenta, por favor.', zh: '请买单。' },
      { es: 'Sigue todo recto y gira a la derecha.', zh: '一直走，然后向右转。' },
    ],
    warmUpQuestions: [
      {
        qEs: '¿Cómo pides en un bar sin cebolla y diciendo que la comida está deliciosa?',
        expectedHintEs: 'Sin cebolla, por favor. ¡Está riquísimo/a!',
        focusZh: '巩固 sin/con 和评价眼前食物味道用 está（不用 es）。',
      },
      {
        qEs: 'En una tienda de ropa, dime cómo preguntas si tienen una talla más grande y dónde están los probadores.',
        expectedHintEs: '¿Tienes una talla más grande? ¿Dónde están los probadores?',
        focusZh: '激活高频购物句型。',
      },
      {
        qEs: 'Señala algo cerca, algo junto a mí y algo lejos usando este/esta, ese/esa, aquel/aquella.',
        expectedHintEs: 'Esta taza, ese libro, aquella lámpara.',
        focusZh: '体会西班牙语三层距离指示代词的直觉。',
      },
      {
        qEs: 'Explícame cómo ir desde la cocina hasta la puerta de la calle en español.',
        expectedHintEs: 'Sigue todo recto, gira a la izquierda/derecha...',
        focusZh: '用真实空间练习左右方向！',
      },
    ],
    roleplay: {
      scenarioEs: 'Almuerzo de menú del día + compra rápida de ropa',
      scenarioZh: '双场景连演：吃午市套餐买单 + 服装店挑尺码',
      studentRoleEs: 'Cliente real en un restaurante español y después en una tienda.',
      studentRoleZh: '客人：自己完成点餐（头盘/主菜/水/不加某配料）、买单，以及试衣买单。',
      teacherRoleEs: 'Camarero/a y dependiente/a (cambia el tono y añade alguna pregunta sorpresa como "¿con hielo?").',
      teacherPrompts: [
        'Buenas tardes, hoy de menú del día tenemos gazpacho, ensalada, paella y pescado. ¿Qué vais a pedir?',
        '¿Para beber? ¿Queréis postre o café?',
        '¡Que aproveche! ... ¿Todo bien? ¿Os traigo la cuenta?',
        '(En la tienda) Hola, ¿buscas algo? Esta camisa queda genial. ¿Te va bien la talla M?',
      ],
    },
    watchOutForChineseLearners: [
      '评价正在吃的菜误说 *Es muy rico → 温和提示：“Cuando pruebas un plato ahora, ¡ESTÁ riquísimo!”。',
      '记住在西班牙餐厅买单要主动开口 “La cuenta, por favor”，因为服务员默认不会催客人。',
      '方向词 izquierda 和 derecha 容易紧张说反：多结合真实手势反复练 3 次。',
    ],
    realLifeChallengeEs:
      'En el próximo bar o restaurante en España, haz tú todo el pedido y pide la cuenta al final.',
    realLifeChallengeZh:
      '下次在西班牙餐厅或咖啡馆，全程由你亲自点餐、说明要求并开口说“La cuenta, por favor”！',
    rubricCriteria: [
      { id: 'restaurant', labelEs: 'Pide menú, requisitos (sin/con) y la cuenta', labelZh: '能独立完成点菜、忌口说明与买单' },
      { id: 'shopping', labelEs: 'Pide tallas, usa este/esta y "me la llevo"', labelZh: '能询问尺码、试穿并正确使用指示代词' },
      { id: 'directions', labelEs: 'Entiende y da direcciones básicas', labelZh: '能听懂并说出直走、左转、右转' },
    ],
  },
  {
    unitId: 'a2-u1',
    level: 'A2',
    titleEs: 'Gustos, opiniones rápidas y visita a la farmacia',
    titleZh: '兴趣喜好讨论（gustar）与药店模拟看病',
    estimatedMinutes: 14,
    studentBriefZh:
      '今天重点攻克“西语式喜欢”（me gusta/n、me encanta/n）以及不舒服时如何清楚地向西班牙药剂师说明症状。',
    studentBriefEs:
      'Debate sobre gustos reales con tu profe y resuelve una consulta en la farmacia.',
    usefulPhrases: [
      { es: 'A mí también. / A mí tampoco.', zh: '我也是。/ 我也不是。' },
      { es: 'La verdad es que no me interesa mucho.', zh: '说实话我不太感兴趣。' },
      { es: 'Me duele la cabeza / la garganta.', zh: '我头疼 / 喉咙疼。' },
      { es: 'Necesito pedir cita con el médico.', zh: '我需要预约看医生。' },
    ],
    warmUpQuestions: [
      {
        qEs: 'Dime 2 cosas que te encantan (una en singular y otra en plural) y 1 cosa que no te gusta nada.',
        expectedHintEs: 'Me encanta viajar / Me encantan las tapas / No me gusta el frío.',
        focusZh: '严查单复数配合：gusta vs gustan，绝不出现 *yo gusto。',
      },
      {
        qEs: 'Yo digo 3 opiniones y tú reaccionas con "a mí también / tampoco / sí / no": "No me gusta el brócoli", "Me encanta el mar", "No me interesa el fútbol".',
        expectedHintEs: 'Respuestas espontáneas correctas.',
        focusZh: '这是日常聊天最能显得西语地道的瞬间反应！',
      },
      {
        qEs: '¿A qué hora te levantas, te duchas y te acuestas normalmente?',
        expectedHintEs: 'Me levanto..., me ducho..., me acuesto...',
        focusZh: '检查自反代词 me 是否准确放在动词前面。',
      },
      {
        qEs: 'Señalo 3 partes del cuerpo y dime "me duele..." o "me duelen..." (cabeza, garganta, pies/ojos).',
        expectedHintEs: 'Me duele la garganta / Me duelen los pies.',
        focusZh: '把 doler 和 gustar 放在一起建立同样的语法直觉。',
      },
    ],
    roleplay: {
      scenarioEs: 'En una farmacia de guardia en España',
      scenarioZh: '晚上在西班牙值班药店买药咨询',
      studentRoleEs: 'Paciente con tos, fiebre o dolor de garganta que responde preguntas sobre alergias.',
      studentRoleZh: '病人：描述 2–3 个症状，说明有没有发烧和过敏，问要不要处方。',
      teacherRoleEs: 'Farmacéutico/a que pregunta desde cuándo tienes síntomas y explica cada cuántas horas tomarlo.',
      teacherPrompts: [
        'Buenas tardes, ¿en qué puedo ayudarte hoy?',
        '¿Desde cuándo te duele? ¿Tienes fiebre o tos?',
        '¿Tienes alergia a algún medicamento?',
        'Toma una pastilla cada ocho horas con agua. ¿Necesitas algo más?',
      ],
    },
    watchOutForChineseLearners: [
      '把 *yo gusto 或 *me gusta los gatos 说出口：轻轻重复正确形式并提醒“gatos son varios → me GUSTAN”。',
      '附和否定句误说 *A mí también：记住对方说 no 时，我也一样是 A mí TAMPOCO。',
      '身体部位误加物主词（*me duele mi cabeza / *me lavo mis manos）：记住西语说 la cabeza / las manos。',
    ],
    realLifeChallengeEs:
      'Encuentra hoy 2 cosas en las que coincidís ("¡a mí también / tampoco!") hablando de comida o planes.',
    realLifeChallengeZh:
      '今天聊吃的或周末计划时，主动用上一次 ¡A mí también! 或 ¡A mí tampoco!，以及一句 La verdad es que...。',
    rubricCriteria: [
      { id: 'gustar', labelEs: 'Concordancia gusta / gustan y también / tampoco', labelZh: '能正确区分 gusta/gustan 并回应 también/tampoco' },
      { id: 'reflexives', labelEs: 'Usa verbos reflexivos y artículos con el cuerpo', labelZh: '正确使用自反动词及身体部位前的定冠词' },
      { id: 'pharmacy', labelEs: 'Explica síntomas básicos en la farmacia', labelZh: '能清楚说出症状并听懂用药频率' },
    ],
  },
  {
    unitId: 'a2-u2',
    level: 'A2',
    titleEs: '¿Qué has hecho hoy? vs ¿Qué hiciste ayer?',
    titleZh: '过去时切换实战：今天（完成时）vs 昨天/旅行（简单过去时）',
    estimatedMinutes: 15,
    studentBriefZh:
      '这是中文母语者最值得练透的一节！中文一个“了”就搞定，而西班牙本土人会明显区分“今天/本周（he hecho）”和“昨天/上周（hice）”。',
    studentBriefEs:
      'Aprende a cambiar con naturalidad entre Pretérito Perfecto (hoy) e Indefinido (ayer / viajes).',
    usefulPhrases: [
      { es: 'Hoy he trabajado / he estudiado...', zh: '今天我工作/学习了……。' },
      { es: 'Todavía no he...', zh: '我还没有……。' },
      { es: 'Ayer fui a... y lo pasé genial.', zh: '昨天我去了……玩得超开心。' },
      { es: '¿Has estado alguna vez en...?', zh: '你曾经去过……吗？' },
    ],
    warmUpQuestions: [
      {
        qEs: 'Dime 3 cosas que HAS HECHO hoy por la mañana y 1 cosa que todavía NO has hecho.',
        expectedHintEs: 'Hoy he desayunado..., he ido..., todavía no he cocinado.',
        focusZh: '确认使用西班牙习惯的 Pretérito Perfecto，并抽测不规则分词 hecho/visto/escrito。',
      },
      {
        qEs: '¿Has estado alguna vez en Andalucía o en otro país de Europa?',
        expectedHintEs: 'Sí, he estado en... / Nunca he estado en...',
        focusZh: '人生经历使用 haber estado en。',
      },
      {
        qEs: 'Ahora cambiamos de chip: ¿qué hiciste AYER y el fin de semana pasado?',
        expectedHintEs: 'Ayer fui..., comí..., hice..., estuve en casa...',
        focusZh: '检测能否立刻切到 Pretérito Indefinido（fui, hice, tuve, estuve）。',
      },
      {
        qEs: 'Repite con acento claro: "hablo / habló", "tomo / tomó", "estudio / estudió".',
        expectedHintEs: 'Diferencia nítida entre acento en penúltima vs última sílaba.',
        focusZh: '确保口语里重音不会让人误解时态！',
      },
    ],
    roleplay: {
      scenarioEs: 'Reencuentro después de las vacaciones',
      scenarioZh: '旅行回来后和朋友互相汇报行程与今日近况',
      studentRoleEs: 'Viajera que cuenta un viaje pasado (indefinido) y qué ha hecho hoy al volver (perfecto).',
      studentRoleZh: '旅行归来：先聊今天刚回家的事，再讲上周旅行去了哪、吃了什么、觉得怎么样。',
      teacherRoleEs: 'Amigo/a entusiasta que alterna preguntas de "hoy" y de "la semana pasada".',
      teacherPrompts: [
        '¡Hola! ¿Ya has comido hoy? ¿Qué has hecho esta mañana?',
        '¡Qué envidia tu viaje! ¿Dónde fuisteis el mes pasado y cuántos días estuvisteis?',
        '¿Qué fue lo que más te gustó? ¿Comisteis bien?',
        '¿Has visto ya las fotos o todavía no?',
      ],
    },
    watchOutForChineseLearners: [
      '用“今天”却误说 *Hoy comí（提示：在西班牙本土更常说 Hoy he comido！）。',
      '规则分词误造不规则词：*he hacido → hecho，*he vido → visto，*he escribido → escrito。',
      '把 falou/habló 的重音读平：轻轻比手势向上点一下最后一拍（ha-BLÓ!）。',
    ],
    realLifeChallengeEs:
      'Esta noche en la cena, haz el resumen de tu día con 3 frases en perfecto ("Hoy he...") y una pregunta en indefinido sobre ayer.',
    realLifeChallengeZh:
      '今晚吃晚饭时，用 3 句现在完成时（Hoy he...）总结今天，再用简单过去时问对方一件昨天的事。',
    rubricCriteria: [
      { id: 'perfecto', labelEs: 'Usa perfecto para hoy / experiencias', labelZh: '谈论今天/人生经历能自然用 he + 过去分词' },
      { id: 'indefinido', labelEs: 'Usa indefinido para ayer / viajes', labelZh: '讲昨天/去年能切换到 fui, hice, tuve, estuve' },
      { id: 'stress', labelEs: 'Marca el acento final en -é / -ó / -í', labelZh: '能读准简单过去时的词尾重音' },
    ],
  },
  {
    unitId: 'a2-u3',
    level: 'A2',
    titleEs: 'Recuerdos de infancia y escapada de futuro',
    titleZh: '回忆童年（未完成时）与规划一次周末短途游',
    estimatedMinutes: 15,
    studentBriefZh:
      '今天一半时间温柔回忆过去（imperfecto），一半时间兴奋规划未来（ir a + 原形 和将来时）！',
    studentBriefEs:
      'Viaja en el tiempo: comparte cómo era tu vida antes y planea juntos una escapada real.',
    usefulPhrases: [
      { es: 'Cuando era pequeña, siempre...', zh: '我小时候总是……。' },
      { es: 'Antes vivía en... y me encantaba...', zh: '以前我住在……我很喜欢……。' },
      { es: '¿Te apetece ir a... este fin de semana?', zh: '这周末你想不想去……？' },
      { es: 'Seguro que lo pasamos genial.', zh: '我们肯定会玩得超开心。' },
    ],
    warmUpQuestions: [
      {
        qEs: '¿Cómo era tu ciudad o barrio cuando eras pequeña? ¿Tranquilo o ruidoso?',
        expectedHintEs: 'Era..., había..., tenía...',
        focusZh: '练习用 imperfecto 描绘画面和背景。',
      },
      {
        qEs: '¿Qué hacías normalmente los veranos o fines de semana antes?',
        expectedHintEs: 'Iba al colegio, comíamos sandía, siempre jugaba...',
        focusZh: '巩固 -aba / -ía 以及不规则动词 era, iba, veía。',
      },
      {
        qEs: '¿Qué vas a hacer mañana y el próximo mes?',
        expectedHintEs: 'Mañana voy a... El próximo mes vamos a...',
        focusZh: '熟练掌握西班牙日常最常用的 ir a + 动词原形。',
      },
      {
        qEs: 'Hazme una predicción sobre el tiempo o sobre tu español el año que viene usando futuro simple.',
        expectedHintEs: 'Mañana lloverá / El año que viene hablaré español muy bien.',
        focusZh: '确认将来时是直接把 -é/-ás/-á 加在动词原形后面！',
      },
    ],
    roleplay: {
      scenarioEs: 'Organizando juntos una escapada real de fin de semana',
      scenarioZh: '像真夫妻/朋友一样商量一次周末去哪儿玩',
      studentRoleEs: 'Organizadora que propone destino, comida, planes (ir a...) y predice el tiempo.',
      studentRoleZh: '策划者：用 ¿Te apetece...? 提议目的地，安排两天行程并预测天气。',
      teacherRoleEs: 'Compañero de viaje que pregunta cómo era ese lugar antes o sugiere alternativas.',
      teacherPrompts: [
        '¡Me encanta la idea de hacer una escapada! ¿Dónde te apetece ir?',
        '¿Qué vamos a hacer el sábado por la mañana y dónde vamos a comer?',
        '¿Crees que hará calor o lloverá? ¿Qué ropa llevamos?',
        'Por cierto, ¿de pequeña viajabas mucho con tu familia?',
      ],
    },
    watchOutForChineseLearners: [
      '把 *ir 在未完成时变错（*iraba）：记住只有三个不规则动词：ser→era, ir→iba, ver→veía！',
      '想说“我们去海边吧”漏掉 a（*Vamos ir a la playa → Vamos A ir a la playa）。',
      '在 Spanish 中问“你想不想……”尽量多用 ¿Te apetece...? 代替生硬的 ¿Quieres...?。',
    ],
    realLifeChallengeEs:
      'Enséñale a tu marido una foto de tu infancia y cuéntale 3 frases en imperfecto sobre ese momento.',
    realLifeChallengeZh:
      '找一张你小时候的照片给老公看，用过去未完成时（tenía, era, vivía, iba...）讲 3 句话！',
    rubricCriteria: [
      { id: 'imperfecto', labelEs: 'Describe infancia/hábitos en imperfecto', labelZh: '能用 imperfecto（含 era/iba）讲述过去习惯' },
      { id: 'ir_a', labelEs: 'Organiza planes con ir a + infinitivo y ¿te apetece?', labelZh: '能用 ir a + 原形与 ¿te apetece? 约计划' },
      { id: 'future', labelEs: 'Hace al menos 1 predicción en futuro simple', labelZh: '能造出将来时预测句（hará, viajaré...）' },
    ],
  },
  {
    unitId: 'b1-u1',
    level: 'B1',
    titleEs: 'Contar una anécdota y el reto POR vs PARA + pronombres',
    titleZh: '叙事大师：讲小插曲（过去时混合）与 por/para + se lo',
    estimatedMinutes: 16,
    studentBriefZh:
      '迈入 B1“正常交流水平”的第一步！试着用西语像讲电影一样描述一次意外或趣事，并用 por/para 和代词让句子更精炼自然。',
    studentBriefEs:
      'Narra una anécdota real combinando imperfecto e indefinido y agiliza tu español con pronombres.',
    usefulPhrases: [
      { es: 'Mientras iba..., de repente...', zh: '我正去……的时候，突然……。' },
      { es: 'Me di cuenta de que...', zh: '我突然意识到……。' },
      { es: '¡Qué faena!', zh: '真不巧！/ 真糟心！' },
      { es: 'Claro, te lo paso / se lo di ayer.', zh: '当然，我递给你 / 我昨天给他了。' },
    ],
    warmUpQuestions: [
      {
        qEs: 'Completa oralmente con el pasado correcto: "Mientras yo (caminar), (empezar) a llover" y "Estaba en casa cuando tú (llamar)".',
        expectedHintEs: 'caminaba / empezó; llamaste.',
        focusZh: '检验“背景画面 = imperfecto，突发事件 = indefinido”的直觉。',
      },
      {
        qEs: 'Cuéntame una pequeña anécdota o algo gracioso que te pasó alguna vez (mínimo 5 frases).',
        expectedHintEs: 'Narración fluida con entonces, de repente y al final.',
        focusZh: '训练 B1 核心能力：连贯叙事！',
      },
      {
        qEs: 'Ronda relámpago de POR vs PARA: "Gracias ___ venir", "Este regalo es ___ ti", "Estudio ___ hablar bien", "Pagué 15 € ___ el libro".',
        expectedHintEs: 'por / para / para / por.',
        focusZh: '区分原因交换（por）和目的对象（para）。',
      },
      {
        qEs: 'Responde sin repetir el sustantivo: "¿Me pasas el agua?", "¿Le diste el regalo a tu madre?".',
        expectedHintEs: 'Sí, te la paso. / Sí, se lo di.',
        focusZh: '注意 el agua 是阴性（la），以及 le + lo 变 se lo！',
      },
    ],
    roleplay: {
      scenarioEs: 'Preparando una sorpresa y contando un imprevisto',
      scenarioZh: '筹备惊喜生日礼物，顺便吐槽路上发生的小意外',
      studentRoleEs: 'Amiga que explica para quién es el regalo, cuánto pagó por él y una anécdota al comprarlo.',
      studentRoleZh: '策划者：用上 por/para、至少一次 se lo/te la，并讲一个小插曲。',
      teacherRoleEs: 'Cómplice que hace preguntas para provocar el uso de pronombres y pasado mixto.',
      teacherPrompts: [
        '¿Para quién es esa bolsa tan bonita? ¿Cuánto pagaste por ella?',
        '¿Y cuándo se lo vas a dar? ¿Se lo envolvemos ya?',
        'Oye, me dijiste que casi llegas tarde ayer. ¿Qué pasó exactamente?',
        '¡Qué faena! Al menos al final salió todo bien, ¿no?',
      ],
    },
    watchOutForChineseLearners: [
      '把背景和突发事件全用同一种过去时：提示她“暂停画格”——哪个动作当时正在进行？那个就用 -aba/-ía！',
      '双宾语代词脱口而出 *le lo doy：轻轻纠正为“se lo doy”（le 见到 lo/la 就害羞变成 se！）。',
      'el agua 用错阳性代词 *te lo paso → 提醒 agua 虽然搭配 el，但其实是阴性名词：te LA paso。',
    ],
    realLifeChallengeEs:
      'Cuéntale hoy una pequeña cosa que te pasó durante el día empezando con "¿No sabes qué me pasó hoy...?".',
    realLifeChallengeZh:
      '今天晚上用一句地道的 “¿No sabes qué me pasó hoy...?” 开头，给老公讲一件今天的小插曲！',
    rubricCriteria: [
      { id: 'past_mix', labelEs: 'Combina imperfecto e indefinido con coherencia', labelZh: '能在一个故事里切换背景（未完成）和事件（简单过去）' },
      { id: 'por_para', labelEs: 'Distingue por y para en casos frecuentes', labelZh: '能准确区分常见 por 和 para 用法' },
      { id: 'pronouns', labelEs: 'Usa lo/la o se lo sin repetir siempre el nombre', labelZh: '能有意识地用代词避免重复名词' },
    ],
  },
  {
    unitId: 'b1-u2',
    level: 'B1',
    titleEs: 'Consejos (imperativo) y buenos deseos (subjuntivo)',
    titleZh: '命令式提建议与虚拟式表达愿望祝福',
    estimatedMinutes: 16,
    studentBriefZh:
      '恭喜练到这里！学会命令式和入门虚拟式，你的西班牙语就会从“表达信息”升级成“带有温度和情感的交流”。',
    studentBriefEs:
      'Da consejos cercanos con imperativo y expresa deseos reales usando el presente de subjuntivo.',
    usefulPhrases: [
      { es: '¡No te preocupes! Todo saldrá bien.', zh: '别担心！一切都会顺利的。' },
      { es: '¡No me digas!', zh: '真的假的？/ 不会吧！' },
      { es: 'Espero que te guste / que descanses.', zh: '希望你喜欢 / 好好休息。' },
      { es: '¡Que tengas un buen día / mucha suerte!', zh: '祝你度过美好一天 / 好运！' },
    ],
    warmUpQuestions: [
      {
        qEs: 'Tu amigo está estresado y mañana tiene un viaje. Dale 3 consejos usando imperativo afirmativo y negativo.',
        expectedHintEs: 'Descansa, no olvides el pasaporte, no te preocupes, pásalo bien.',
        focusZh: '检查代词位置：肯定连在后（escríbeme），否定放前面（no te preocupes）。',
      },
      {
        qEs: 'Dime 4 deseos típicos en España con "¡Que + subjuntivo!" para: comer, dormir, estar enfermo y salir de fiesta.',
        expectedHintEs: '¡Que aproveche! ¡Que descanses! ¡Que te mejores! ¡Que te diviertas!',
        focusZh: '让虚拟式以最温暖高频的方式真正进入口语肌肉记忆。',
      },
      {
        qEs: 'Completa con subjuntivo: "Quiero que tú (venir)...", "Espero que (hacer) sol...", "Es importante que (practicar)...".',
        expectedHintEs: 'vengas / haga / practiques.',
        focusZh: '巩固不同主语表达愿望/建议时要切换“元音互换”。',
      },
      {
        qEs: 'Reacciona con sorpresa a esta noticia: "¡Me he ganado dos billetes para ir a Roma!".',
        expectedHintEs: '¡No me digas! ¡Qué guay! ¡Qué suerte!',
        focusZh: '区分 ¡Dime!（说吧）和 ¡No me digas!（不会吧！）。',
      },
    ],
    roleplay: {
      scenarioEs: 'Preparando una entrevista o viaje importante',
      scenarioZh: '好朋友明天有重要面试或长途旅行，你给她打气叮嘱',
      studentRoleEs: 'Amiga cercana que da consejos prácticos y buenos deseos con emoción.',
      studentRoleZh: '贴心闺蜜：给出 3 条肯定/否定建议，并用 2–3 句虚拟式送上祝福。',
      teacherRoleEs: 'Persona algo nerviosa que pide consejos y reacciona con dudas o bromas.',
      teacherPrompts: [
        'Ay, estoy súper nervioso por mañana, no sé si voy a hacerlo bien...',
        '¿Qué me recomiendas que haga esta noche?',
        '¡Uy, casi se me olvida el documento importante!',
        '¡Gracias! ¿Qué me deseas para mañana?',
      ],
    },
    watchOutForChineseLearners: [
      '否定命令式代词放错位置（*No preocupes te → No te preocupes）。',
      '记住口诀 “ven di sal haz ten ve pon sé” 对付常见不规则 tú 肯定命令式。',
      'Espero que 后误接陈述式（*Espero que te gusta → Espero que te GUSTE）：提醒“hope / want → 元音换一边！”。',
    ],
    realLifeChallengeEs:
      'Manda o di hoy 2 deseos reales con "¡Que + subjuntivo!" (por ejemplo antes de comer o antes de dormir).',
    realLifeChallengeZh:
      '今天真实使用至少两次 “¡Que + 虚拟式!”（如饭前 ¡Que aproveche!，睡前 ¡Que descanses! 或出门前 ¡Que te vaya bien!）。',
    rubricCriteria: [
      { id: 'imperative', labelEs: 'Alterna imperativo afirmativo y negativo con pronombres', labelZh: '能正确使用肯定/否定命令式及代词位置' },
      { id: 'wishes', labelEs: 'Usa fórmulas de deseo (¡Que tengas/descanses!)', labelZh: '能自然说出常见虚拟式祝福语' },
      { id: 'subj_intro', labelEs: 'Aplica espero que / quiero que + subjuntivo', labelZh: '能在 espero que / quiero que 后尝试切换虚拟式' },
    ],
  },
  {
    unitId: 'b1-u3',
    level: 'B1',
    titleEs: 'Debate real España vs China y coloquialismos',
    titleZh: '毕业总实战：中西文化辩论、租房办事与地道口语',
    estimatedMinutes: 18,
    studentBriefZh:
      '最后一关！现在你可以像普通西班牙居民一样讨论观点、比较生活差异、处理租房问题，并自然飙出 ¡qué fuerte! / me da igual / a lo mejor 等灵魂口语！',
    studentBriefEs:
      'Conversación libre nivel B1: opina, argumenta, resuelve un trámite y usa español coloquial real.',
    usefulPhrases: [
      { es: 'Creo que... / No creo que sea...', zh: '我觉得…… / 我不觉得……。' },
      { es: 'Echo de menos...', zh: '我想念……。' },
      { es: 'Aunque es difícil, merece la pena.', zh: '虽然很难，但很值得。' },
      { es: 'Me da igual, ¡tú eliges! Por cierto...', zh: '我都行，你选吧！对了……' },
    ],
    warmUpQuestions: [
      {
        qEs: '¿Qué es lo que más te gusta de España y qué echas de menos de China? Usa "además", "aunque" y "sin embargo".',
        expectedHintEs: 'Respuesta argumentada de 4–5 frases sin juntar "aunque + pero".',
        focusZh: '检验 B1 逻辑连接词和自然表达长度。',
      },
      {
        qEs: 'Opina con "creo que" y "no creo que" sobre vivir en el centro vs vivir cerca de la playa.',
        expectedHintEs: 'Creo que es... / No creo que sea...',
        focusZh: '严查肯定陈述式 vs 否定虚拟式 (sea)。',
      },
      {
        qEs: 'Reacciona con una expresión española a estas 3 frases: "El alquiler ha subido 300 €", "¿Italiano o japonés?", "¡Me ha tocado un viaje!".',
        expectedHintEs: '¡Qué fuerte! / Me da igual, tú eliges / ¡Qué guay!',
        focusZh: '激活西班牙本土高频语气词。',
      },
      {
        qEs: 'Explícame 2 cosas necesarias para alquilar un piso y vivir en España (fianza, gastos incluidos, empadronamiento).',
        expectedHintEs: 'Hay que pagar fianza y pedir cita para el empadronamiento.',
        focusZh: '验证解决真实生活事务的词汇储备。',
      },
    ],
    roleplay: {
      scenarioEs: 'Llamada a un propietario de piso + charla de cierre con amigos',
      scenarioZh: '电话咨询租房细节 + 和朋友轻松决定周末聚餐',
      studentRoleEs: 'Persona independiente que pregunta por gastos/fianza/empadronamiento y luego charla relajada.',
      studentRoleZh: '独立沟通者：问清楚水电费是否包含、押金几个月、能否办住家证明，再自然切换闲聊。',
      teacherRoleEs: 'Propietario/a español/a que habla a ritmo normal y luego hace de amigo/a.',
      teacherPrompts: [
        '¿Dime? Sí, el piso sigue disponible. ¿Tienes alguna pregunta sobre el alquiler?',
        'Pido un mes de fianza y los gastos de luz y agua van aparte. ¿Necesitas empadronarte?',
        '(Cambio a amigo) ¡Buff, qué caro está todo! Oye, a lo mejor cenamos juntos el viernes. ¿Dónde vamos?',
        'Por cierto, ¿qué consejo le darías a otro chino que empieza a aprender español?',
      ],
    },
    watchOutForChineseLearners: [
      '中式成对连接词错误（*Aunque es caro, pero me gusta）：立刻温和打断并让二选一（去掉 pero！）。',
      'a lo mejor 误用虚拟式：提醒口语万能词 a lo mejor 永远接陈述式（a lo mejor vamos）。',
      '表达“无所谓/都行”不要直译成冷漠的 *No me importa：鼓励说亲切的 “Me da igual, ¡tú eliges!”。',
    ],
    realLifeChallengeEs:
      '¡Reto final B1! Mantén una conversación de 10 minutos seguidos SOLO en español sobre un tema cotidiano sin cambiar al inglés ni al chino.',
    realLifeChallengeZh:
      'B1 终极挑战！就一个日常话题和老公进行连续 10 分钟的【纯西语】聊天，不切换中文或英文，遇到不会的词用西语解释过去！',
    rubricCriteria: [
      { id: 'connectors', labelEs: 'Argumenta sin error "aunque + pero" y usa creo/no creo que', labelZh: '能有逻辑地表达观点，避免 aunque+pero 连用' },
      { id: 'trames', labelEs: 'Resuelve temas de alquiler / vida diaria en España', labelZh: '能应对租房、办事等真实生活对话' },
      { id: 'colloquial', labelEs: 'Entiende y usa expresiones reales (qué fuerte, me da igual, a lo mejor)', labelZh: '能听懂并自然使用西班牙日常口语表达' },
    ],
  },
  ...EXTRA_TUTOR_SESSIONS,
];

export function getTutorSessionByUnitId(unitId: string): TutorSession | undefined {
  return TUTOR_SESSIONS.find((s) => s.unitId === unitId);
}
