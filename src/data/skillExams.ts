import type { CefrLevel } from '../types/curriculum';

export interface SkillQuestion {
  id: string;
  promptEs: string;
  promptZh: string;
  options: string[];
  correctIndex: number;
  explanationZh: string;
}

export interface ListeningSkillExam {
  id: string;
  level: CefrLevel;
  titleEs: string;
  titleZh: string;
  scenarioZh: string;
  audioScriptEs: string;
  questions: SkillQuestion[];
}

export interface SpeakingSkillTask {
  id: string;
  promptEs: string;
  promptZh: string;
  targetEs: string;
  phoneticTipZh: string;
}

export interface SpeakingSkillExam {
  id: string;
  level: CefrLevel;
  titleEs: string;
  titleZh: string;
  scenarioZh: string;
  tasks: SpeakingSkillTask[];
}

export interface WritingSkillExam {
  id: string;
  level: CefrLevel;
  titleEs: string;
  titleZh: string;
  scenarioZh: string;
  promptEs: string;
  promptZh: string;
  minWords: number;
  targetHintsEs: string[];
  sampleAnswerEs: string;
  checklistZh: string[];
}

export interface ReadingSkillExam {
  id: string;
  level: CefrLevel;
  titleEs: string;
  titleZh: string;
  genreEs: string;
  passageEs: string;
  questions: SkillQuestion[];
}

export const LISTENING_EXAMS: ListeningSkillExam[] = [
  // A0 (2)
  {
    id: 'lst-a0-1',
    level: 'A0',
    titleEs: 'Presentación en clase',
    titleZh: '课堂上的自我介绍',
    scenarioZh: '听一段新同学在西班牙语课上的自我介绍，回答 3 个问题。',
    audioScriptEs:
      'Hola, buenos días. Me llamo Mei y soy de China, de Shanghái. Tengo veintiocho años. Vivo en Madrid con mi marido. Mi número de teléfono es el seis, cinco, dos, cuatro, ocho, uno.',
    questions: [
      {
        id: 'lst-a0-1-q1',
        promptEs: '¿De dónde es Mei?',
        promptZh: 'Mei 来自哪里？',
        options: ['De Pekín', 'De Shanghái', 'De Cantón', 'De Valencia'],
        correctIndex: 1,
        explanationZh: '录音中说 “soy de China, de Shanghái”。',
      },
      {
        id: 'lst-a0-1-q2',
        promptEs: '¿Cuántos años tiene?',
        promptZh: '她多大了？',
        options: ['26', '27', '28', '38'],
        correctIndex: 2,
        explanationZh: 'veintiocho 是 28。',
      },
      {
        id: 'lst-a0-1-q3',
        promptEs: '¿Dónde vive ahora?',
        promptZh: '她现在住在哪里？',
        options: ['En Barcelona', 'En Sevilla', 'En Bilbao', 'En Madrid'],
        correctIndex: 3,
        explanationZh: '录音中说 “Vivo en Madrid con mi marido”。',
      },
    ],
  },
  {
    id: 'lst-a0-2',
    level: 'A0',
    titleEs: 'En la cafetería',
    titleZh: '在咖啡馆点单',
    scenarioZh: '听一段在西班牙咖啡馆点早餐和结账的录音。',
    audioScriptEs:
      'Buenos días. Quiero un café con leche y una tostada con tomate, por favor. ¿Cuánto cuesta todo? Son tres euros con cincuenta céntimos. Aquí tiene cinco euros. Muchas gracias, hasta luego.',
    questions: [
      {
        id: 'lst-a0-2-q1',
        promptEs: '¿Qué bebe la cliente?',
        promptZh: '顾客点了什么喝的？',
        options: ['Un té verde', 'Un café solo', 'Un café con leche', 'Un zumo de naranja'],
        correctIndex: 2,
        explanationZh: '录音中说 “Quiero un café con leche”。',
      },
      {
        id: 'lst-a0-2-q2',
        promptEs: '¿Cuánto cuesta el desayuno?',
        promptZh: '这顿早餐多少钱？',
        options: ['3,50 €', '5,00 €', '2,50 €', '4,50 €'],
        correctIndex: 0,
        explanationZh: '“Son tres euros con cincuenta céntimos” 就是 3.50 欧元。',
      },
      {
        id: 'lst-a0-2-q3',
        promptEs: '¿Con qué billete paga?',
        promptZh: '她付了多少钱？',
        options: ['Diez euros', 'Veinte euros', 'Cinco euros', 'Dos euros'],
        correctIndex: 2,
        explanationZh: '录音中说 “Aquí tiene cinco euros”。',
      },
    ],
  },
  // A1 (2)
  {
    id: 'lst-a1-1',
    level: 'A1',
    titleEs: 'Horarios y rutina diaria',
    titleZh: '日常作息与时间',
    scenarioZh: '听 Carlos 描述自己工作日和周末的习惯。',
    audioScriptEs:
      'De lunes a viernes me levanto a las siete y media y desayuno siempre a las ocho. Trabajo en una oficina cerca de la estación de Atocha. Salgo de trabajar a las seis de la tarde y los martes voy al gimnasio. Los domingos como paella con mi familia.',
    questions: [
      {
        id: 'lst-a1-1-q1',
        promptEs: '¿A qué hora se levanta entre semana?',
        promptZh: '他工作日几点起床？',
        options: ['A las 7:00', 'A las 7:30', 'A las 8:00', 'A las 8:30'],
        correctIndex: 1,
        explanationZh: '“a las siete y media” = 7:30。',
      },
      {
        id: 'lst-a1-1-q2',
        promptEs: '¿Qué día va al gimnasio?',
        promptZh: '他星期几去健身房？',
        options: ['Los lunes', 'Los martes', 'Los jueves', 'Los domingos'],
        correctIndex: 1,
        explanationZh: '录音中说 “los martes voy al gimnasio”。',
      },
      {
        id: 'lst-a1-1-q3',
        promptEs: '¿Qué hace los domingos?',
        promptZh: '他星期天做什么？',
        options: ['Trabaja en la oficina', 'Estudia chino', 'Come paella con su familia', 'Va al cine'],
        correctIndex: 2,
        explanationZh: '“Los domingos como paella con mi familia”。',
      },
    ],
  },
  {
    id: 'lst-a1-2',
    level: 'A1',
    titleEs: 'Indicaciones en la ciudad',
    titleZh: '街头问路指南',
    scenarioZh: '听一位路人告诉你去药店和地铁站怎么走。',
    audioScriptEs:
      'Perdone, para ir a la farmacia siga todo recto por esta calle unos cien metros. Luego gire a la derecha en el supermercado grande. La farmacia está enfrente del parque y al lado de la panadería. La estación de metro está justo detrás del parque.',
    questions: [
      {
        id: 'lst-a1-2-q1',
        promptEs: '¿Dónde debe girar a la derecha?',
        promptZh: '应该在哪里右转？',
        options: ['En la plaza', 'En el semáforo', 'En el supermercado grande', 'En la panadería'],
        correctIndex: 2,
        explanationZh: '“gire a la derecha en el supermercado grande”。',
      },
      {
        id: 'lst-a1-2-q2',
        promptEs: '¿Dónde está la farmacia?',
        promptZh: '药店在哪里？',
        options: ['Detrás del parque', 'Enfrente del parque y al lado de la panadería', 'Dentro de la estación', 'Lejos de la panadería'],
        correctIndex: 1,
        explanationZh: '录音说药店在公园对面（enfrente del parque）、面包店旁边（al lado de la panadería）。',
      },
      {
        id: 'lst-a1-2-q3',
        promptEs: '¿Qué está justo detrás del parque?',
        promptZh: '公园正后方是什么？',
        options: ['La estación de metro', 'El banco', 'El hospital', 'El supermercado'],
        correctIndex: 0,
        explanationZh: '“La estación de metro está justo detrás del parque”。',
      },
    ],
  },
  // A2 (2)
  {
    id: 'lst-a2-1',
    level: 'A2',
    titleEs: 'Un viaje en tren a Sevilla',
    titleZh: '坐高铁去塞维利亚的经历',
    scenarioZh: '听 Laura 讲述她上周末去塞维利亚旅行的过去时描述。',
    audioScriptEs:
      'El sábado pasado cogí el tren AVE de las nueve y llegué a Sevilla a las once y media. Hacía mucho sol y calor, pero lo pasamos genial. Visitamos el Real Alcázar por la tarde y cenamos tapas en un bar típico de Triana. Volvimos a Madrid el domingo por la noche, muy cansados pero felices.',
    questions: [
      {
        id: 'lst-a2-1-q1',
        promptEs: '¿Cuánto duró el viaje en tren?',
        promptZh: '火车行程花了多久？',
        options: ['Una hora y media', 'Dos horas', 'Dos horas y media', 'Tres horas'],
        correctIndex: 2,
        explanationZh: '9:00 出发，11:30 到达，一共两个半小时。',
      },
      {
        id: 'lst-a2-1-q2',
        promptEs: '¿Qué tiempo hacía en Sevilla?',
        promptZh: '塞维利亚天气怎么样？',
        options: ['Llovía mucho', 'Hacía mucho sol y calor', 'Hacía frío y viento', 'Estaba nublado'],
        correctIndex: 1,
        explanationZh: '“Hacía mucho sol y calor”。',
      },
      {
        id: 'lst-a2-1-q3',
        promptEs: '¿Dónde cenaron tapas?',
        promptZh: '他们在哪里吃的 tapas？',
        options: ['En el tren', 'En el hotel', 'En un bar de Triana', 'En el Real Alcázar'],
        correctIndex: 2,
        explanationZh: '“cenamos tapas en un bar típico de Triana”。',
      },
    ],
  },
  {
    id: 'lst-a2-2',
    level: 'A2',
    titleEs: 'Cita con el médico',
    titleZh: '电话预约看医生',
    scenarioZh: '听一段关于症状描述与复诊建议的医疗对话。',
    audioScriptEs:
      'Buenos días, centro de salud Retiro. Hola, me llamo Ana. Desde ayer me duele mucho la garganta y tengo un poco de fiebre. No puedo ir hoy por la mañana porque trabajo, pero ¿hay cita para hoy por la tarde? Sí, a las cinco menos cuarto con la doctora Ruiz. Traiga su tarjeta sanitaria, por favor.',
    questions: [
      {
        id: 'lst-a2-2-q1',
        promptEs: '¿Qué síntomas tiene Ana?',
        promptZh: 'Ana 有什么症状？',
        options: ['Dolor de cabeza y tos', 'Dolor de garganta y un poco de fiebre', 'Dolor de estómago', 'Dolor de espalda'],
        correctIndex: 1,
        explanationZh: '“me duele mucho la garganta y tengo un poco de fiebre”。',
      },
      {
        id: 'lst-a2-2-q2',
        promptEs: '¿A qué hora le dan la cita?',
        promptZh: '医生给她约在几点？',
        options: ['A las 4:45 de la tarde', 'A las 5:15 de la tarde', 'A las 4:15 de la tarde', 'A las 5:45 de la tarde'],
        correctIndex: 0,
        explanationZh: '“a las cinco menos cuarto” = 差一刻五点 = 4:45（16:45）。',
      },
      {
        id: 'lst-a2-2-q3',
        promptEs: '¿Qué documento tiene que llevar?',
        promptZh: '她需要带什么证件？',
        options: ['El pasaporte', 'El carné de conducir', 'La tarjeta sanitaria', 'El contrato de trabajo'],
        correctIndex: 2,
        explanationZh: '“Traiga su tarjeta sanitaria, por favor”。',
      },
    ],
  },
  // B1 (2)
  {
    id: 'lst-b1-1',
    level: 'B1',
    titleEs: 'Mensaje de voz: cambio de plan',
    titleZh: '语音留言：活动改期与建议',
    scenarioZh: '听朋友发的语音留言，注意虚拟式表达建议和原因。',
    audioScriptEs:
      'Oye, perdona que te mande un audio tan tarde. Al final han cancelado el concierto del viernes porque se ha puesto enfermo el cantante. Te recomiendo que guardes la entrada, porque si el grupo fija otra fecha, servirá igual. Si te apetece, podemos cenar juntos el sábado y así me cuentas qué tal te ha ido la entrevista de trabajo.',
    questions: [
      {
        id: 'lst-b1-1-q1',
        promptEs: '¿Por qué se ha cancelado el concierto?',
        promptZh: '为什么演唱会取消了？',
        options: ['Por el mal tiempo', 'Porque el cantante está enfermo', 'Porque no se vendieron entradas', 'Por problemas en la sala'],
        correctIndex: 1,
        explanationZh: '“porque se ha puesto enfermo el cantante”。',
      },
      {
        id: 'lst-b1-1-q2',
        promptEs: '¿Qué le recomienda hacer con la entrada?',
        promptZh: '朋友建议怎么处理门票？',
        options: ['Tirarla', 'Venderla hoy mismo', 'Guardarla para otra fecha', 'Regalarla'],
        correctIndex: 2,
        explanationZh: '“Te recomiendo que guardes la entrada, porque si el grupo fija otra fecha, servirá igual”。',
      },
      {
        id: 'lst-b1-1-q3',
        promptEs: '¿Qué propone para el sábado?',
        promptZh: '朋友提议周六做什么？',
        options: ['Ir a otro concierto', 'Cenar juntos y hablar de la entrevista', 'Estudiar para el examen', 'Quedarse en casa'],
        correctIndex: 1,
        explanationZh: '“podemos cenar juntos el sábado y así me cuentas qué tal te ha ido la entrevista”。',
      },
    ],
  },
  {
    id: 'lst-b1-2',
    level: 'B1',
    titleEs: 'Opiniones sobre el teletrabajo',
    titleZh: '关于远程办公的观点访谈',
    scenarioZh: '听一位在巴塞罗那工作的设计师谈远程办公的利弊。',
    audioScriptEs:
      'Desde hace dos años trabajo en un modelo híbrido: voy a la oficina los lunes y miércoles y trabajo desde casa el resto de la semana. Creo que es la opción ideal porque así ahorro tiempo en el transporte y me concentro mejor en las tareas creativas. Sin embargo, si no organizas bien tu horario, es fácil acabar trabajando más horas de la cuenta y sentirte un poco aislado del equipo.',
    questions: [
      {
        id: 'lst-b1-2-q1',
        promptEs: '¿Cuántos días a la semana va a la oficina?',
        promptZh: '她每周去几天办公室？',
        options: ['Un día', 'Dos días', 'Tres días', 'Cinco días'],
        correctIndex: 1,
        explanationZh: '只有周一和周三去办公室（los lunes y miércoles），共两天。',
      },
      {
        id: 'lst-b1-2-q2',
        promptEs: '¿Qué ventaja destaca del teletrabajo?',
        promptZh: '她强调了远程办公的什么优点？',
        options: ['Gana más sueldo', 'Ahorra tiempo en transporte y se concentra mejor', 'Tiene menos reuniones', 'Viaja gratis'],
        correctIndex: 1,
        explanationZh: '“ahorro tiempo en el transporte y me concentro mejor en las tareas creativas”。',
      },
      {
        id: 'lst-b1-2-q3',
        promptEs: '¿Qué riesgo menciona si no te organizas?',
        promptZh: '如果不规划好时间，有什么风险？',
        options: ['Perder el trabajo', 'Trabajar más horas y sentirse aislado', 'No cobrar el mes', 'Gastar más luz'],
        correctIndex: 1,
        explanationZh: '“acabar trabajando más horas de la cuenta y sentirte un poco aislado del equipo”。',
      },
    ],
  },
];

export const SPEAKING_EXAMS: SpeakingSkillExam[] = [
  // A0 (2)
  {
    id: 'spk-a0-1',
    level: 'A0',
    titleEs: 'Saludos y presentación personal',
    titleZh: '基础问候与自我介绍',
    scenarioZh: '依次朗读并录下 3 句自我介绍常用表达，系统评估准确度。',
    tasks: [
      {
        id: 'spk-a0-1-t1',
        promptEs: 'Saluda por la mañana y di tu nombre.',
        promptZh: '早上好并介绍自己的名字。',
        targetEs: 'Hola, buenos días. Me llamo Ana.',
        phoneticTipZh: '注意 H 不发音，ll 读类似中文的“y”。',
      },
      {
        id: 'spk-a0-1-t2',
        promptEs: 'Di tu país de origen.',
        promptZh: '说出你来自哪个国家。',
        targetEs: 'Soy de China y vivo en España.',
        phoneticTipZh: 'España 的 ñ 类似“尼亚”的连读鼻音。',
      },
      {
        id: 'spk-a0-1-t3',
        promptEs: 'Despídete con educación.',
        promptZh: '礼貌告别并说谢谢。',
        targetEs: 'Muchas gracias, hasta pronto.',
        phoneticTipZh: 'gracias 里的 ci 在西班牙读轻咬舌音 [θ]。',
      },
    ],
  },
  {
    id: 'spk-a0-2',
    level: 'A0',
    titleEs: 'Pedir en un bar',
    titleZh: '在酒吧/咖啡馆点单',
    scenarioZh: '模拟在西班牙 bar 点餐和买单的 3 句高频口语。',
    tasks: [
      {
        id: 'spk-a0-2-t1',
        promptEs: 'Pide un café y un vaso de agua.',
        promptZh: '点一杯加奶咖啡和一杯水。',
        targetEs: 'Quiero un café con leche y un vaso de agua, por favor.',
        phoneticTipZh: 'quiero 开头 qu 只发 [k] 音，不发 [kw]。',
      },
      {
        id: 'spk-a0-2-t2',
        promptEs: 'Pregunta el precio.',
        promptZh: '询问一共多少钱。',
        targetEs: 'Perdone, ¿cuánto es todo?',
        phoneticTipZh: '疑问句语调结尾自然上扬。',
      },
      {
        id: 'spk-a0-2-t3',
        promptEs: 'Pide pagar con tarjeta.',
        promptZh: '询问能否刷卡支付。',
        targetEs: '¿Puedo pagar con tarjeta?',
        phoneticTipZh: 'tarjeta 中的 j 发清脆的喉音 [x]，像轻咳。',
      },
    ],
  },
  // A1 (2)
  {
    id: 'spk-a1-1',
    level: 'A1',
    titleEs: 'Tu rutina de cada día',
    titleZh: '描述你的日常作息',
    scenarioZh: '用现在时描述起床、学习与周末休闲习惯。',
    tasks: [
      {
        id: 'spk-a1-1-t1',
        promptEs: 'Di a qué hora te levantas.',
        promptZh: '说你每天几点起床。',
        targetEs: 'Todos los días me levanto a las ocho de la mañana.',
        phoneticTipZh: '反身代词 me 要与 levanto 连贯读出。',
      },
      {
        id: 'spk-a1-1-t2',
        promptEs: 'Di que estudias español por la tarde.',
        promptZh: '说你下午学习西班牙语。',
        targetEs: 'Por la tarde estudio español en casa durante una hora.',
        phoneticTipZh: 'durante 重音在第二个音节 ran 上。',
      },
      {
        id: 'spk-a1-1-t3',
        promptEs: 'Habla de lo que te gusta hacer el fin de semana.',
        promptZh: '说说你周末喜欢做什么。',
        targetEs: 'El fin de semana me gusta pasear y cocinar con mi familia.',
        phoneticTipZh: 'me gusta 后面直接跟动词原形，注意连读。',
      },
    ],
  },
  {
    id: 'spk-a1-2',
    level: 'A1',
    titleEs: 'De compras y direcciones',
    titleZh: '购物与问路实用表达',
    scenarioZh: '在西班牙街头问路和服装店试穿的口语练习。',
    tasks: [
      {
        id: 'spk-a1-2-t1',
        promptEs: 'Pregunta dónde está la estación de metro.',
        promptZh: '礼貌询问最近的地铁站在哪。',
        targetEs: 'Disculpa, ¿dónde está la estación de metro más cercana?',
        phoneticTipZh: 'cercana 中第一个 c 发咬舌音 [θ]，第二个发 [k]。',
      },
      {
        id: 'spk-a1-2-t2',
        promptEs: 'Pide otra talla en la tienda.',
        promptZh: '问店员有没有大一号的尺码。',
        targetEs: '¿Tiene esta camiseta en una talla más grande?',
        phoneticTipZh: 'talla 读作 [ˈtaʎa]，注意双写 ll。',
      },
      {
        id: 'spk-a1-2-t3',
        promptEs: 'Explica qué dirección debes seguir.',
        promptZh: '说出“直走然后左转”。',
        targetEs: 'Siga todo recto y luego gire a la izquierda.',
        phoneticTipZh: 'recto 里的 r 为弹舌音，izquierda 的 z 发咬舌音。',
      },
    ],
  },
  // A2 (2)
  {
    id: 'spk-a2-1',
    level: 'A2',
    titleEs: 'Contar el fin de semana pasado',
    titleZh: '讲述上周末经历',
    scenarioZh: '练习简单过去时 (pretérito indefinido) 描述真实活动。',
    tasks: [
      {
        id: 'spk-a2-1-t1',
        promptEs: 'Di a dónde fuiste el sábado.',
        promptZh: '说上周六你去了哪里。',
        targetEs: 'El sábado pasado fui a un restaurante español con unos amigos.',
        phoneticTipZh: 'restaurante 的重音在 ran，结尾不要吞掉 -te。',
      },
      {
        id: 'spk-a2-1-t2',
        promptEs: 'Di qué comiste y cómo estaba.',
        promptZh: '说你吃了什么以及味道如何。',
        targetEs: 'Comimos paella y tortilla de patatas, todo estaba buenísimo.',
        phoneticTipZh: 'buenísimo 重音在 í 上，语气可以带出夸赞感。',
      },
      {
        id: 'spk-a2-1-t3',
        promptEs: 'Di qué hiciste el domingo.',
        promptZh: '说周日你在家休息并看了电影。',
        targetEs: 'El domingo descansé en casa y vi una película muy interesante.',
        phoneticTipZh: 'descansé 结尾重音必须清晰，否则会听成虚拟式。',
      },
    ],
  },
  {
    id: 'spk-a2-2',
    level: 'A2',
    titleEs: 'En la consulta médica',
    titleZh: '看病与描述身体不适',
    scenarioZh: '模拟向西班牙家庭医生准确描述症状。',
    tasks: [
      {
        id: 'spk-a2-2-t1',
        promptEs: 'Di qué te duele desde ayer.',
        promptZh: '说从昨天开始头疼和喉咙痛。',
        targetEs: 'Desde ayer me duele la cabeza y tengo dolor de garganta.',
        phoneticTipZh: 'garganta 里的两个 g 都要发软浊音。',
      },
      {
        id: 'spk-a2-2-t2',
        promptEs: 'Explica que no puedes dormir bien.',
        promptZh: '说你发了一点烧所以没睡好。',
        targetEs: 'Tengo un poco de fiebre y no he dormido bien esta noche.',
        phoneticTipZh: 'no he dormido 连读成类似 [noe]。',
      },
      {
        id: 'spk-a2-2-t3',
        promptEs: 'Pregunta cuántas veces debes tomar el medicamento.',
        promptZh: '问这个药一天吃几次。',
        targetEs: '¿Cuántas veces al día tengo que tomar esta medicina?',
        phoneticTipZh: 'medicina 中的 ci 在西班牙读咬舌音 [θi]。',
      },
    ],
  },
  // B1 (2)
  {
    id: 'spk-b1-1',
    level: 'B1',
    titleEs: 'Dar consejos y expresar deseos',
    titleZh: '提出建议与表达期望',
    scenarioZh: '练习使用 B1 核心虚拟式句型给朋友提出建议。',
    tasks: [
      {
        id: 'spk-b1-1-t1',
        promptEs: 'Recomienda hablar español cada día.',
        promptZh: '建议对方每天练一点西班牙语。',
        targetEs: 'Te recomiendo que practiques español un poco cada día.',
        phoneticTipZh: 'practiques 是虚拟式现在时，重音在 ti 上。',
      },
      {
        id: 'spk-b1-1-t2',
        promptEs: 'Expresa un deseo para tu futuro.',
        promptZh: '表达明年想去安达卢西亚旅行的愿望。',
        targetEs: 'Ojalá podamos viajar por Andalucía el año que viene.',
        phoneticTipZh: 'Ojalá 重音在最后一个音节 á。',
      },
      {
        id: 'spk-b1-1-t3',
        promptEs: 'Da tu opinión con matices.',
        promptZh: '说虽然很难，但是你正在进步很多。',
        targetEs: 'Aunque al principio cuesta un poco, creo que estoy mejorando mucho.',
        phoneticTipZh: 'mejoro / mejorando 里的 j 发清晰喉音。',
      },
    ],
  },
  {
    id: 'spk-b1-2',
    level: 'B1',
    titleEs: 'Planes e hipótesis',
    titleZh: '条件假设与未来规划',
    scenarioZh: '练习使用如果条件句 (si + 现在/未完成过去) 与条件式。',
    tasks: [
      {
        id: 'spk-b1-2-t1',
        promptEs: 'Habla de un plan realista si tienes tiempo.',
        promptZh: '说如果这个周末有时间，你会去海边。',
        targetEs: 'Si tengo tiempo libre este fin de semana, iré a la playa.',
        phoneticTipZh: 'iré 重音在结尾 é，表达清晰将来时。',
      },
      {
        id: 'spk-b1-2-t2',
        promptEs: 'Haz una petición muy educada.',
        promptZh: '用条件式礼貌请对方说慢一点。',
        targetEs: '¿Podrías hablar un poco más despacio, por favor?',
        phoneticTipZh: 'Podrías 里的 dr 发轻连音，重音在 í。',
      },
      {
        id: 'spk-b1-2-t3',
        promptEs: 'Explica una preferencia personal.',
        promptZh: '说你宁愿住在安静且有阳光的小城市。',
        targetEs: 'Preferiría vivir en una ciudad tranquila y con mucho sol.',
        phoneticTipZh: '注意 preferiría 中的两个 r：单弹舌与柔音衔接。',
      },
    ],
  },
];

export const WRITING_EXAMS: WritingSkillExam[] = [
  // A0 (2)
  {
    id: 'wrt-a0-1',
    level: 'A0',
    titleEs: 'Tarjeta de presentación',
    titleZh: '写一张自我介绍小卡片',
    scenarioZh: '你刚加入一个西班牙语学习群，请用西班牙语向大家打招呼。',
    promptEs: 'Escribe una breve presentación: saludo, nombre, país, edad y ciudad donde vives.',
    promptZh: '请写一段简短介绍，包含：问候语、名字、国籍/来自哪里、年龄和目前居住的城市（至少 15 词）。',
    minWords: 15,
    targetHintsEs: ['hola', 'me llamo', 'soy de', 'tengo', 'vivo'],
    sampleAnswerEs:
      '¡Hola a todos! Me llamo Lin. Soy de China y tengo veintinueve años. Ahora vivo en Madrid con mi marido. ¡Mucho gusto!',
    checklistZh: ['有礼貌问候语（Hola / Buenos días）', '使用了 Me llamo... 介绍名字', '说明了来自中国和年龄（tengo... años）', '提到了目前居住的城市'],
  },
  {
    id: 'wrt-a0-2',
    level: 'A0',
    titleEs: 'Mensaje de WhatsApp para quedar',
    titleZh: '给朋友发 WhatsApp 约咖啡',
    scenarioZh: '想约新朋友明天下午在咖啡馆见面。',
    promptEs: 'Escribe un mensaje corto para saludar, proponer un café mañana y despedirte.',
    promptZh: '发一条短消息：打招呼、问对方怎么样、约明天喝咖啡并道别（至少 15 词）。',
    minWords: 15,
    targetHintsEs: ['hola', 'qué tal', 'café', 'mañana', 'hasta'],
    sampleAnswerEs:
      'Hola Marta, ¿qué tal? Mañana por la tarde quiero tomar un café en el centro. ¿Tienes tiempo? Gracias, ¡hasta mañana!',
    checklistZh: ['有打招呼和问近况（¿qué tal?）', '提到了具体时间（mañana）和活动（café）', '用了问句确认对方时间', '结尾礼貌道别'],
  },
  // A1 (2)
  {
    id: 'wrt-a1-1',
    level: 'A1',
    titleEs: 'Un día normal en mi vida',
    titleZh: '描写我普通的一天',
    scenarioZh: '向西班牙语老师介绍你从早到晚的典型日程。',
    promptEs: 'Describe tu rutina diaria de la mañana a la noche usando horas y conectores básicos.',
    promptZh: '用具体时间和连接词（primero, luego, por la tarde...）描写你一天的作息（至少 30 词）。',
    minWords: 30,
    targetHintsEs: ['levanto', 'desayuno', 'trabajo', 'estudio', 'por la noche'],
    sampleAnswerEs:
      'Todos los días me levanto a las siete y media. Primero desayuno café con tostadas y salgo de casa a las ocho y media. Por la mañana trabajo desde casa y como a las dos. Por la tarde estudio español una hora y doy un paseo. Por la noche ceno ligero y leo un libro antes de dormir.',
    checklistZh: ['至少写出 3 个具体时间点（a las...）', '使用了至少 1 个反身动词（me levanto / me acuesto）', '涵盖了早、中、晚三个时段', '使用了基本连接词（primero, luego, después）'],
  },
  {
    id: 'wrt-a1-2',
    level: 'A1',
    titleEs: 'Mi barrio y mi casa',
    titleZh: '介绍我的家与附近街区',
    scenarioZh: '你的中国朋友准备来西班牙玩，你想介绍一下你住的地方。',
    promptEs: 'Describe cómo es tu piso, qué habitaciones tiene y qué lugares hay en tu barrio.',
    promptZh: '描述你的房子格局、有哪些房间，以及街区附近有什么设施（hay... / está...）（至少 30 词）。',
    minWords: 30,
    targetHintsEs: ['piso', 'hay', 'cerca', 'tiene', 'barrio'],
    sampleAnswerEs:
      'Mi piso está en un barrio muy tranquilo y bonito. Tiene dos habitaciones, un salón luminoso, una cocina pequeña y un baño. En la cocina hay una mesa grande donde desayunamos todos los días. Cerca de mi casa hay un supermercado, una farmacia y una estación de metro. Me gusta mucho vivir aquí porque hay mucho sol.',
    checklistZh: ['正确区分了 hay（有）和 está（位置在）', '提到了至少 3 个房间名称', '描述了街区周边的至少 2 个地点', '表达了你的个人感受（me gusta...）'],
  },
  // A2 (2)
  {
    id: 'wrt-a2-1',
    level: 'A2',
    titleEs: 'Postal de mis últimas vacaciones',
    titleZh: '上一场旅行的明信片',
    scenarioZh: '写一封简短邮件告诉朋友你上次去某座城市旅行的经历。',
    promptEs: 'Cuenta dónde fuiste, con quién, qué hiciste y qué te pareció la comida o el tiempo.',
    promptZh: '用简单过去时讲述上次旅行去了哪、和谁去、做了什么以及对美食或天气的评价（至少 45 词）。',
    minWords: 45,
    targetHintsEs: ['fui', 'visitamos', 'comimos', 'hacía', 'gustó'],
    sampleAnswerEs:
      'Hola Clara: El mes pasado fui a Granada con mi marido y lo pasamos fenomenal. Llegamos el viernes por la tarde y nos quedamos en un hotel cerca del centro. El sábado visitamos la Alhambra y paseamos por el Albaicín. Hacía un tiempo excelente y comimos tapas deliciosas por toda la ciudad. Fue un viaje inolvidable y me encantaría volver pronto. Un abrazo.',
    checklistZh: ['正确使用简单过去时（fui, visitamos, comimos 等）', '交代了出行时间和同伴', '用未完成过去时描述了天气或环境（hacía...）', '结尾有总结感受和邮件问候'],
  },
  {
    id: 'wrt-a2-2',
    level: 'A2',
    titleEs: 'Correo para alquilar una habitación',
    titleZh: '发邮件咨询租房信息',
    scenarioZh: '你在 Idealista 看到一条不错的合租广告，给房东写邮件咨询。',
    promptEs: 'Escribe un correo formal o semiformal al propietario preguntando por el precio, gastos y visita.',
    promptZh: '写一封礼貌的咨询邮件，自我介绍并询问房租、水电费包含情况及能否看房（至少 45 词）。',
    minWords: 45,
    targetHintsEs: ['anuncio', 'gastos', 'visitar', 'gracias', 'saludos'],
    sampleAnswerEs:
      'Buenos días: He visto su anuncio en internet sobre la habitación en el centro y estoy muy interesada. Soy estudiante de español, una persona tranquila y muy ordenada. ¿Podría decirme si los gastos de agua, luz e internet están incluidos en el precio? Además, me gustaría saber cuándo es posible visitar el piso esta semana. Muchas gracias de antemano. Un saludo cordial.',
    checklistZh: ['使用礼貌称呼（Buenos días / Estimado...）', '简单介绍了自己（性格/职业）', '至少提出了 2 个具体租房问题（费用、看房时间）', '使用正式结尾（Un saludo / Gracias de antemano）'],
  },
  // B1 (2)
  {
    id: 'wrt-b1-1',
    level: 'B1',
    titleEs: 'Consejos para aprender idiomas',
    titleZh: '给外语初学者的建议信',
    scenarioZh: '一位西班牙朋友刚开始学中文，觉得汉字和声调很难，请你写信鼓励并给建议。',
    promptEs: 'Escribe un texto dando consejos con subjuntivo (te recomiendo que, es importante que...) y compartiendo tu experiencia.',
    promptZh: '分享你学西语的经验，并用虚拟式句型至少给出 3 条实用学习建议（至少 65 词）。',
    minWords: 65,
    targetHintsEs: ['recomiendo que', 'importante que', 'aunque', 'experiencia', 'ánimo'],
    sampleAnswerEs:
      'Hola Pablo: Me alegro muchísimo de que hayas empezado a estudiar chino. Al principio es completamente normal que los tonos y los caracteres te parezcan difíciles, porque yo sentí lo mismo cuando empecé con el español. Desde mi experiencia, te recomiendo que estudies un poco cada día en lugar de memorizar mucho solo un día a la semana. También es muy importante que escuches audios reales y que no tengas miedo de equivocarte al hablar. Aunque ahora cueste trabajo, en pocos meses notarás una gran mejora. ¡Mucho ánimo!',
    checklistZh: ['正确使用了至少 2 个虚拟式句型（recomiendo que / es importante que / no tengas miedo）', '使用了转折连词（aunque / pero / sin embargo）', '结合了个人学习经历进行对比鼓励', '文章结构清晰，首尾完整，不少于 65 词'],
  },
  {
    id: 'wrt-b1-2',
    level: 'B1',
    titleEs: 'Ventajas de vivir en España',
    titleZh: '议论文：在西班牙生活的利与弊',
    scenarioZh: '在你的西语博客上分享你对在西班牙生活的真实看法。',
    promptEs: 'Explica qué ventajas y desventajas ves en la vida diaria en España, justificando tus opiniones.',
    promptZh: '从气候、饮食、社交节奏和办事效率等方面谈谈在西班牙生活的优缺点并给出理由（至少 65 词）。',
    minWords: 65,
    targetHintsEs: ['por un lado', 'por otro lado', 'sin embargo', 'opino que', 'calidad de vida'],
    sampleAnswerEs:
      'Desde que vivo en España he descubierto que la vida aquí tiene muchos aspectos positivos. Por un lado, el clima es estupendo y la gente suele ser muy abierta y cercana, lo que hace que sea fácil disfrutar de la calle y de la buena gastronomía. Además, considero que se valora mucho el tiempo libre y la familia. Por otro lado, creo que los trámites burocráticos a veces son demasiado lentos y los horarios de las comidas son muy distintos a los de China. Sin embargo, en general opino que la calidad de vida merece totalmente la pena.',
    checklistZh: ['使用了对比结构词（por un lado / por otro lado / sin embargo）', '明确列出了至少 2 个优点和 1 个缺点', '使用了表达观点的动词（creo que / opino que / considero que）', '字数达到 65 词以上，逻辑通顺'],
  },
];

export const READING_EXAMS: ReadingSkillExam[] = [
  // A0 (2)
  {
    id: 'rdg-a0-1',
    level: 'A0',
    titleEs: 'Horario de la biblioteca',
    titleZh: '阅读：社区图书馆营业告示',
    genreEs: 'Cartel informativo · 通知告示',
    passageEs:
      'BIBLIOTECA MUNICIPAL SOL. Horario de lunes a viernes: de 9:00 a 20:00. Sábados: de 10:00 a 14:00. Domingos y festivos: cerrado. Wifi gratis y sala de estudio en la segunda planta.',
    questions: [
      {
        id: 'rdg-a0-1-q1',
        promptEs: '¿A qué hora abre la biblioteca los sábados?',
        promptZh: '图书馆星期六几点开门？',
        options: ['A las 9:00', 'A las 10:00', 'A las 14:00', 'Está cerrada'],
        correctIndex: 1,
        explanationZh: '告示上写明 “Sábados: de 10:00 a 14:00”。',
      },
      {
        id: 'rdg-a0-1-q2',
        promptEs: '¿Qué día está cerrada?',
        promptZh: '哪一天不营业？',
        options: ['Los lunes', 'Los viernes', 'Los sábados', 'Los domingos'],
        correctIndex: 3,
        explanationZh: '“Domingos y festivos: cerrado”。',
      },
      {
        id: 'rdg-a0-1-q3',
        promptEs: '¿Dónde está la sala de estudio?',
        promptZh: '自习室在几楼？',
        options: ['En la planta baja', 'En la primera planta', 'En la segunda planta', 'En el sótano'],
        correctIndex: 2,
        explanationZh: '“en la segunda planta” 即二楼（西班牙语二楼通常高于地面层）。',
      },
    ],
  },
  {
    id: 'rdg-a0-2',
    level: 'A0',
    titleEs: 'Nota en la nevera',
    titleZh: '阅读：冰箱上的便利贴',
    genreEs: 'Nota personal · 留言条',
    passageEs:
      'Hola amor: hoy llego a casa a las siete porque tengo reunión. En la mesa hay fruta y en la nevera hay leche fría. ¿Puedes comprar pan y tomates en el súper? ¡Gracias, te quiero!',
    questions: [
      {
        id: 'rdg-a0-2-q1',
        promptEs: '¿A qué hora llega a casa?',
        promptZh: '留言的人几点回家？',
        options: ['A las seis', 'A las siete', 'A las ocho', 'A las nueve'],
        correctIndex: 1,
        explanationZh: '“hoy llego a casa a las siete”。',
      },
      {
        id: 'rdg-a0-2-q2',
        promptEs: '¿Qué hay en la mesa?',
        promptZh: '桌子上有什么？',
        options: ['Pan', 'Tomates', 'Fruta', 'Leche fría'],
        correctIndex: 2,
        explanationZh: '“En la mesa hay fruta”。',
      },
      {
        id: 'rdg-a0-2-q3',
        promptEs: '¿Qué pide comprar en el supermercado?',
        promptZh: '留言请求去超市买什么？',
        options: ['Pan y tomates', 'Leche y fruta', 'Café y azúcar', 'Agua y pan'],
        correctIndex: 0,
        explanationZh: '“¿Puedes comprar pan y tomates en el súper?”',
      },
    ],
  },
  // A1 (2)
  {
    id: 'rdg-a1-1',
    level: 'A1',
    titleEs: 'Anuncio de clase de cocina',
    titleZh: '阅读：西班牙烹饪课海报',
    genreEs: 'Anuncio · 课程广告',
    passageEs:
      '¿Quieres aprender a cocinar paella y tortilla española? Clases en grupos pequeños (máximo 8 personas) todos los miércoles y sábados por la tarde. Precio: 35 € por clase (ingredientes y bebida incluidos). Calle Mayor 18, metro Sol.',
    questions: [
      {
        id: 'rdg-a1-1-q1',
        promptEs: '¿Cuántas personas hay como máximo en clase?',
        promptZh: '每班最多有多少人？',
        options: ['6', '8', '10', '18'],
        correctIndex: 1,
        explanationZh: '“máximo 8 personas”。',
      },
      {
        id: 'rdg-a1-1-q2',
        promptEs: '¿Qué incluye el precio de 35 €?',
        promptZh: '35 欧元包含什么？',
        options: ['Solo la receta', 'Un libro de cocina', 'Ingredientes y bebida', 'Transporte'],
        correctIndex: 2,
        explanationZh: '“(ingredientes y bebida incluidos)”。',
      },
      {
        id: 'rdg-a1-1-q3',
        promptEs: '¿Cuándo son las clases?',
        promptZh: '什么时候上课？',
        options: ['Lunes y viernes por la mañana', 'Todos los días', 'Miércoles y sábados por la tarde', 'Solo domingos'],
        correctIndex: 2,
        explanationZh: '“todos los miércoles y sábados por la tarde”。',
      },
    ],
  },
  {
    id: 'rdg-a1-2',
    level: 'A1',
    titleEs: 'Correo de mi hermana',
    titleZh: '阅读：姐姐发来的电子邮件',
    genreEs: 'Correo electrónico · 邮件',
    passageEs:
      'Hola hermanita: el próximo viernes es el cumpleaños de mamá y vamos a hacer una cena sorpresa en mi casa. Yo preparo la ensalada y el postre. ¿Puedes traer el vino y comprar unas flores? Llegamos todos a las ocho y media. Un beso grande, Lucía.',
    questions: [
      {
        id: 'rdg-a1-2-q1',
        promptEs: '¿Qué celebran el próximo viernes?',
        promptZh: '下周五要庆祝什么？',
        options: ['El aniversario de Lucía', 'El cumpleaños de mamá', 'Navidad', 'Un nuevo piso'],
        correctIndex: 1,
        explanationZh: '“el próximo viernes es el cumpleaños de mamá”。',
      },
      {
        id: 'rdg-a1-2-q2',
        promptEs: '¿Qué prepara Lucía?',
        promptZh: 'Lucía 负责准备什么？',
        options: ['El vino y las flores', 'La tortilla', 'La ensalada y el postre', 'El café'],
        correctIndex: 2,
        explanationZh: '“Yo preparo la ensalada y el postre”。',
      },
      {
        id: 'rdg-a1-2-q3',
        promptEs: '¿A qué hora quedan todos?',
        promptZh: '大家几点到？',
        options: ['A las 8:00', 'A las 8:30', 'A las 9:00', 'A las 9:30'],
        correctIndex: 1,
        explanationZh: '“a las ocho y media” = 8:30。',
      },
    ],
  },
  // A2 (2)
  {
    id: 'rdg-a2-1',
    level: 'A2',
    titleEs: 'Reseña de un restaurante',
    titleZh: '阅读：餐厅顾客真实评价',
    genreEs: 'Reseña online · 餐厅点评',
    passageEs:
      'Fuimos a El Rincón de Valencia el domingo pasado para celebrar nuestro aniversario. El lugar es acogedor y los camareros son muy amables, pero tuvimos que esperar veinte minutos aunque teníamos reserva. Pedimos arroz a banda y estuvo increíble, aunque el postre nos pareció un poco caro. En resumen, volveríamos otro día entre semana.',
    questions: [
      {
        id: 'rdg-a2-1-q1',
        promptEs: '¿Qué problema tuvieron al llegar?',
        promptZh: '他们到餐厅时遇到了什么问题？',
        options: ['No encontraron el sitio', 'Estaba cerrado', 'Esperaron 20 minutos aunque habían reservado', 'El camarero fue borde'],
        correctIndex: 2,
        explanationZh: '“tuvimos que esperar veinte minutos aunque teníamos reserva”。',
      },
      {
        id: 'rdg-a2-1-q2',
        promptEs: '¿Qué opinan del arroz?',
        promptZh: '他们对米饭菜肴评价如何？',
        options: ['Estaba frío', 'Estaba increíble', 'Demasiado salado', 'Muy caro'],
        correctIndex: 1,
        explanationZh: '“Pedimos arroz a banda y estuvo increíble”。',
      },
      {
        id: 'rdg-a2-1-q3',
        promptEs: '¿Cuándo prefieren volver?',
        promptZh: '他们表示下次愿意什么时候再来？',
        options: ['Nunca', 'Un domingo', 'Un día entre semana', 'En Navidad'],
        correctIndex: 2,
        explanationZh: '“volveríamos otro día entre semana”（工作日）。',
      },
    ],
  },
  {
    id: 'rdg-a2-2',
    level: 'A2',
    titleEs: 'Cambio de horario en el gimnasio',
    titleZh: '阅读：健身房通知邮件',
    genreEs: 'Aviso · 客户通知',
    passageEs:
      'Estimados socios: por obras de mejora en la piscina, esta zona permanecerá cerrada del 10 al 18 de marzo. Sin embargo, las salas de máquinas y las clases de yoga seguirán abiertas con su horario habitual. Como compensación, todos los socios pueden invitar a un amigo gratis durante el mes de marzo.',
    questions: [
      {
        id: 'rdg-a2-2-q1',
        promptEs: '¿Qué parte del gimnasio estará cerrada?',
        promptZh: '健身房的哪一部分将暂停开放？',
        options: ['Todo el gimnasio', 'La sala de máquinas', 'Las clases de yoga', 'La piscina'],
        correctIndex: 3,
        explanationZh: '“por obras de mejora en la piscina, esta zona permanecerá cerrada”。',
      },
      {
        id: 'rdg-a2-2-q2',
        promptEs: '¿Cuántos días durarán las obras?',
        promptZh: '施工大概从几号到几号？',
        options: ['Del 1 al 10 de marzo', 'Del 10 al 18 de marzo', 'Todo el mes', 'Solo un día'],
        correctIndex: 1,
        explanationZh: '通知写明 “del 10 al 18 de marzo”。',
      },
      {
        id: 'rdg-a2-2-q3',
        promptEs: '¿Qué compensación ofrecen a los socios?',
        promptZh: '作为补偿，会员获得什么福利？',
        options: ['Un mes gratis', 'Invitar a un amigo gratis en marzo', 'Una botella de agua', 'Clases privadas gratis'],
        correctIndex: 1,
        explanationZh: '“pueden invitar a un amigo gratis durante el mes de marzo”。',
      },
    ],
  },
  // B1 (2)
  {
    id: 'rdg-b1-1',
    level: 'B1',
    titleEs: 'Artículo breve: las siestas y los horarios',
    titleZh: '阅读：关于西班牙午休与作息的小文章',
    genreEs: 'Artículo cultural · 文化短文',
    passageEs:
      'Aunque en el extranjero se suele pensar que todos los españoles duermen la siesta cada día, la realidad actual es muy distinta. Debido a las largas jornadas laborales y a la falta de tiempo, la mayoría de los trabajadores no puede volver a casa a mediodía. Aun así, en las ciudades pequeñas y durante los fines de semana o vacaciones de verano, esta costumbre sigue siendo un símbolo de descanso muy valorado.',
    questions: [
      {
        id: 'rdg-b1-1-q1',
        promptEs: '¿Qué idea falsa existe en el extranjero según el texto?',
        promptZh: '文章指出国外通常有什么刻板印象？',
        options: ['Que nadie trabaja en España', 'Que todos los españoles duermen la siesta cada día', 'Que las vacaciones duran todo el verano', 'Que todos viven en ciudades pequeñas'],
        correctIndex: 1,
        explanationZh: '首句明确提到 “se suele pensar que todos los españoles duermen la siesta cada día, la realidad actual es muy distinta”。',
      },
      {
        id: 'rdg-b1-1-q2',
        promptEs: '¿Por qué la mayoría no puede echarse la siesta entre semana?',
        promptZh: '为什么大多数上班族工作日没法午睡？',
        options: ['Porque no les gusta dormir', 'Por el ruido de la calle', 'Por las largas jornadas laborales y la falta de tiempo', 'Porque las tiendas están abiertas'],
        correctIndex: 2,
        explanationZh: '“Debido a las largas jornadas laborales y a la falta de tiempo”。',
      },
      {
        id: 'rdg-b1-1-q3',
        promptEs: '¿Cuándo sobrevive todavía esta costumbre?',
        promptZh: '这个习惯现在主要在什么时候保留？',
        options: ['Solo en Madrid', 'En fines de semana, vacaciones y ciudades pequeñas', 'En las oficinas grandes', 'Nunca'],
        correctIndex: 1,
        explanationZh: '“en las ciudades pequeñas y durante los fines de semana o vacaciones de verano”。',
      },
    ],
  },
  {
    id: 'rdg-b1-2',
    level: 'B1',
    titleEs: 'Foro: aprender un idioma viviendo en pareja bilingüe',
    titleZh: '阅读：跨国伴侣学语言的论坛讨论',
    genreEs: 'Entrada de foro · 论坛分享',
    passageEs:
      'Cuando empecé a salir con mi pareja española, pensé que aprendería el idioma automáticamente solo escuchando. Sin embargo, al cabo de unos meses me di cuenta de que, si no estudiaba de forma estructurada, acababa cometiendo siempre los mismos errores. Lo que realmente funcionó fue combinar sesiones diarias cortas de vocabulario y gramática con diez minutos de conversación guiada en español sin cambiar al inglés.',
    questions: [
      {
        id: 'rdg-b1-2-q1',
        promptEs: '¿Qué creía el autor al principio?',
        promptZh: '作者最初以为怎样就能学会语言？',
        options: ['Que sería imposible aprender', 'Que aprendería automáticamente solo escuchando', 'Que solo hacía falta leer novelas', 'Que debía pagar una academia cara'],
        correctIndex: 1,
        explanationZh: '“pensé que aprendería el idioma automáticamente solo escuchando”。',
      },
      {
        id: 'rdg-b1-2-q2',
        promptEs: '¿Qué problema descubrió tras unos meses?',
        promptZh: '几个月后他发现了什么问题？',
        options: ['Que olvidó su idioma materno', 'Que cometía siempre los mismos errores por falta de estructura', 'Que su pareja no quería hablarle', 'Que hablaba demasiado rápido'],
        correctIndex: 1,
        explanationZh: '“si no estudiaba de forma estructurada, acababa cometiendo siempre los mismos errores”。',
      },
      {
        id: 'rdg-b1-2-q3',
        promptEs: '¿Qué método le dio mejores resultados?',
        promptZh: '最终什么方法最有效？',
        options: ['Ver televisión sin subtítulos 5 horas', 'Combinar estudio diario corto y 10 minutos de charla sin cambiar al inglés', 'Hablar solo inglés', 'Traducir diccionarios'],
        correctIndex: 1,
        explanationZh: '“combinar sesiones diarias cortas de vocabulario y gramática con diez minutos de conversación guiada en español sin cambiar al inglés”。',
      },
    ],
  },
];

export const ALL_SKILL_EXAMS_COUNT =
  LISTENING_EXAMS.length +
  SPEAKING_EXAMS.length +
  WRITING_EXAMS.length +
  READING_EXAMS.length;
