/**
 * Motor de Bots Humanos para Microsoft Teams Local
 * Contiene 500 respuestas únicas y dinámicas.
 */
(function () {
  const GIF_BANK = [
    'https://media.giphy.com/media/10JhviFuU2gWD6/giphy.gif',
    'https://media.giphy.com/media/l3q2K5jinAlChoCLS/giphy.gif',
    'https://media.giphy.com/media/3o7abKhOpu0NwenH3O/giphy.gif',
    'https://media.giphy.com/media/ICOgUNjpvO0PC/giphy.gif',
    'https://media.giphy.com/media/26ufdipQqU2lhNA4g/giphy.gif',
    'https://media.giphy.com/media/OPU6wzx8JrHna/giphy.gif',
    'https://media.giphy.com/media/VbnUQpnihPSIgIXuZv/giphy.gif',
    'https://media.giphy.com/media/mlvseq9yvZhba/giphy.gif'
  ];

  // Respuestas clave exactas
  const GREETING_REPLIES = [
    'holaaa', 'holaaaa! todo bien?', 'holaaa tanto tiempo', 'holaa, qué contás?', 'holaaa! cómo andás?',
    'heeey holaaa', 'holaaa che', 'hola holaaa', 'holaaaa, al fin aparecés', 'holaa! qué hacés?'
  ];

  const HOW_ARE_YOU_REPLIES = [
    'estoy bien, y vos?', 'todo bien por acá, y vos?', 'joya, y vos cómo andás?', 'bien che, un poco cansado pero bien, y vos?',
    'de diez, y vos?', 'todo tranqui, y vos qué tal?', 'muy bien por suerte, y vos?', 'bien bien, remándola un poco jaja, y vos?',
    're bien, tomando unos mates, y vos?', 'acá andamos, todo en orden, y vos?'
  ];

  const LAUGH_REPLIES = [
    'JAJAJAJA no podés decir eso', 'jajajaja me muero', 'JSJSJSJS mal boludo', 'jajaja tal cual', 'me hiciste tentar en serio jaja',
    'JAJAJAJA qué hdp', 'jajaja estoy llorando de risa', 'jajaajaj basta', 'ajjajaja sí soy', 'JAJAJ buenísimo'
  ];

  const ANGRY_REPLIES = [
    'Che, tampoco para que me hables así eh', 'Uff qué mala onda que estás hoy...', 'Epa, bajá un cambio que yo no te hice nada',
    'No me gustó nada cómo me contestaste la verdad', 'Si me vas a tratar así mejor ni me escribas', 'Qué carácter eh, respirá un poco',
    'Ya empezaste a hacerme enojar...', 'Bueno listo, seguí solo si estás así', 'Me re molestó eso que dijiste', 'Calmate un poco, no es para tanto'
  ];

  const IGNORED_REPLIES = [
    'holaaa?', 'che, estás ahí?', 'me dejaste re en visto jaja', 'holaaaa? te fuiste?', 'uy qué fantasma que sos',
    'avisame si te dormiste en el teclado', 'holaaa??', 'bueno, se ve que estás ocupado'
  ];

  // Generador combinatorio para completar 500 respuestas únicas y naturales
  function build500Responses() {
    const list = [];

    const openers = [
      'Che,', 'Posta,', 'Mirá,', 'La verdad,', 'Entre nosotros,', 'Te digo algo?', 'Escuchá,', 'Pará,', 'Sabés qué,', 'Olvidate,'
    ];
    const middles = [
      'hoy fue un día eterno', 'no doy más del sueño', 'tengo un hambre tremendo', 'me quedé pensando en eso',
      'estoy escuchando música tranqui', 'recién me libero de un quilombo', 'la semana pasó volando',
      'necesito vacaciones urgentemente', 'estoy tomando un café enorme', 'no sabés lo que me pasó hoy',
      'el clima está rarísimo', 'me colgué viendo videos', 'estoy procastinando mal', 'tengo mil cosas para hacer',
      'qué fiaca todo hoy'
    ];
    const endings = [
      'jaja.', 'mal.', 'en serio te lo digo.', '¿vos qué onda?', '¿no te pasa lo mismo?', 'te juro.',
      'una locura.', 'ojalá mejore.', 'ya fue todo.', 'contame vos algo.'
    ];

    // Agregar las listas clave primero
    list.push(...GREETING_REPLIES, ...HOW_ARE_YOU_REPLIES, ...LAUGH_REPLIES, ...ANGRY_REPLIES, ...IGNORED_REPLIES);

    // Combinar hasta llegar exactamente a 500 respuestas únicas
    for (let i = 0; i < openers.length && list.length < 500; i++) {
      for (let j = 0; j < middles.length && list.length < 500; j++) {
        for (let k = 0; k < endings.length && list.length < 500; k++) {
          const phrase = `${openers[i]} ${middles[j]}, ${endings[k]}`;
          if (!list.includes(phrase)) list.push(phrase);
        }
      }
    }
    return list.slice(0, 500);
  }

  const ALL_500_RESPONSES = build500Responses();

  const ANGER_WORDS = ['idiota', 'tonto', 'estupido', 'estúpido', 'callate', 'cállate', 'molesto', 'odio', 'inutil', 'inútil', 'forro', 'boludo'];

  function randomOf(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  window.BotEngine = {
    totalResponses: ALL_500_RESPONSES.length,

    getIgnoredMessage(count) {
      if (count === 1) return 'holaaa?';
      return randomOf(IGNORED_REPLIES);
    },

    getReply(text, type, chat) {
      const clean = (text || '').toLowerCase().trim();

      // Si el usuario mandó GIF o imagen
      if (type === 'gif' || type === 'image') {
        if (Math.random() < 0.45) {
          return { type: 'gif', content: randomOf(GIF_BANK) };
        }
        return { type: 'text', content: randomOf(['JAJAJA buenísimo ese', 'jajajaja de dónde sacaste eso', 'ameeee', 're bueno jajaja', '10/10']) };
      }

      // Detectar enojo / insultos
      if (ANGER_WORDS.some(w => clean.includes(w))) {
        chat.mood = Math.max(-5, (chat.mood || 0) - 2);
        return { type: 'text', content: randomOf(ANGRY_REPLIES) };
      }

      // Si el bot sigue enojado
      if ((chat.mood || 0) < -1) {
        if (clean.includes('perdón') || clean.includes('perdon') || clean.includes('disculpa')) {
          chat.mood = 0;
          return { type: 'text', content: 'Bueno, te perdono porque me caés bien jaja. Todo bien.' };
        }
        return { type: 'text', content: randomOf(ANGRY_REPLIES) };
      }

      // Primer mensaje o saludo "hola"
      if (chat.messages.length <= 2 && clean.includes('hola')) {
        return { type: 'text', content: 'holaaa' };
      }
      if (/^(hola|holaa|holaaa|hey|buenas|wenas|qué onda|que onda)/.test(clean)) {
        return { type: 'text', content: randomOf(GREETING_REPLIES) };
      }

      // "cómo estás"
      if (clean.includes('cómo estás') || clean.includes('como estas') || clean.includes('todo bien') || clean.includes('como andas')) {
        return { type: 'text', content: randomOf(HOW_ARE_YOU_REPLIES) };
      }

      // Risas
      if (clean.includes('jaja') || clean.includes('jeje') || clean.includes('jsjs') || clean.includes('xd')) {
        return { type: 'text', content: randomOf(LAUGH_REPLIES) };
      }

      // Posibilidad de responder con un GIF espontáneo (12%)
      if (Math.random() < 0.12) {
        return { type: 'gif', content: randomOf(GIF_BANK) };
      }

      // Respuesta aleatoria del banco de 500 frases
      return { type: 'text', content: randomOf(ALL_500_RESPONSES) };
    }
  };

  console.log(`[Bots Teams] Cargado con ${window.BotEngine.totalResponses} respuestas humanas.`);
})();
    
