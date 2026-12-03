// PhoneBox interface translations for the Claude dock template. See docs/DEVELOPMENT.md for the locale checks.
// Merged deeply into the other packs, like locale-zz-night.js: a plain top-level assign would replace whole language
// entries.
function pbClaudeMerge(prev, extra) {
  const next = { ...prev };
  for (const [lang, pack] of Object.entries(extra)) {
    const old = next[lang] || {};
    next[lang] = {
      ...old,
      ...(pack.strings && { strings: { ...old.strings, ...pack.strings } }),
      ...(pack.catalog && { catalog: { ...old.catalog, ...pack.catalog } }),
      ...(pack.panel && { panel: { ...old.panel, ...pack.panel } }),
    };
  }
  return next;
}
window.PhoneBoxLocaleData = Object.assign(pbClaudeMerge(window.PhoneBoxLocaleData || {}, {
  "en": {
    "strings": {
      "s.js.pageGlow": "Red glow",
      "s.js.pageGlowHint": "Soft red light that drifts slowly behind the widgets"
    },
    "catalog": {
      "Home deck": "Home deck",
      "Inbox": "Inbox",
      "Your day at a glance: the time, the weather, what is next, your inbox, the team and Claude, with the song playing.": "Your day at a glance: the time, the weather, what is next, your inbox, the team and Claude, with the song playing.",
      "The evening inbox triage: read each mail and the reply Claude drafted, and send it with two taps.": "The evening inbox triage: read each mail and the reply Claude drafted, and send it with two taps.",
      "Claude dock": "Claude dock",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.",
      "My day": "My day",
      "Claude live": "Claude live",
      "Team board": "Team board",
      "My tasks": "My tasks",
      "Your own tasks from the team board: what is late, what is due today and what is left to sort.": "Your own tasks from the team board: what is late, what is due today and what is left to sort.",
      "Everything Claude on one page: your day, live chats, the team board and the usage limit.": "Everything Claude on one page: your day, live chats, the team board and the usage limit.",
      "Today in one flow: calendar events, Claude's scheduled tasks, the song playing, the month and the weather.": "Today in one flow: calendar events, Claude's scheduled tasks, the song playing, the month and the weather.",
      "What Claude is doing right now, your latest chats, the usage limit and a focus timer.": "What Claude is doing right now, your latest chats, the usage limit and a focus timer.",
      "The team task board: your queue, everyone's progress today and what was asked three times.": "The team task board: your queue, everyone's progress today and what was asked three times."
    }
  },
  "tr": {
    "strings": {
      "s.js.pageGlow": "Kırmızı ışıltı",
      "s.js.pageGlowHint": "Bileşenlerin arkasında yavaşça süzülen yumuşak kırmızı ışık"
    },
    "catalog": {
      "Home deck": "Ana ekran",
      "Inbox": "Gelen kutusu",
      "Your day at a glance: the time, the weather, what is next, your inbox, the team and Claude, with the song playing.": "Gününüz bir bakışta: saat, hava durumu, sıradaki iş, gelen kutunuz, ekip ve Claude, çalan şarkıyla birlikte.",
      "The evening inbox triage: read each mail and the reply Claude drafted, and send it with two taps.": "Akşam gelen kutusu taraması: her e-postayı ve Claude'un hazırladığı yanıtı okuyun, iki dokunuşla gönderin.",
      "Claude dock": "Claude paneli",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "Claude'a tek bakışta: masaüstü uygulamasının sıradaki zamanlanmış görevleri, kullanım sınırı, canlı oturumlar ve odak zamanlayıcısı.",
      "My day": "Günüm",
      "Claude live": "Claude canlı",
      "Team board": "Ekip panosu",
      "My tasks": "Görevlerim",
      "Your own tasks from the team board: what is late, what is due today and what is left to sort.": "Ekip panosundaki kendi görevleriniz: gecikenler, bugün bitmesi gerekenler ve ayıklanacaklar.",
      "Everything Claude on one page: your day, live chats, the team board and the usage limit.": "Claude ile ilgili her şey tek sayfada: gününüz, canlı sohbetler, ekip panosu ve kullanım sınırı.",
      "Today in one flow: calendar events, Claude's scheduled tasks, the song playing, the month and the weather.": "Bugün tek akışta: takvim etkinlikleri, Claude'un zamanlanmış görevleri, çalan şarkı, ay ve hava durumu.",
      "What Claude is doing right now, your latest chats, the usage limit and a focus timer.": "Claude'un şu anda ne yaptığı, son sohbetleriniz, kullanım sınırı ve bir odak zamanlayıcısı.",
      "The team task board: your queue, everyone's progress today and what was asked three times.": "Ekip görev panosu: sıranız, herkesin bugünkü ilerlemesi ve üç kez istenenler."
    }
  },
  "de": {
    "strings": {
      "s.js.pageGlow": "Rotes Leuchten",
      "s.js.pageGlowHint": "Sanftes rotes Licht, das langsam hinter den Widgets schwebt"
    },
    "catalog": {
      "Home deck": "Start-Deck",
      "Inbox": "Posteingang",
      "Your day at a glance: the time, the weather, what is next, your inbox, the team and Claude, with the song playing.": "Dein Tag auf einen Blick: Uhrzeit, Wetter, was als Nächstes kommt, dein Posteingang, das Team und Claude, dazu der laufende Song.",
      "The evening inbox triage: read each mail and the reply Claude drafted, and send it with two taps.": "Die abendliche Posteingangs-Sichtung: jede Mail und Claudes Antwortentwurf lesen und mit zwei Tippern senden.",
      "Claude dock": "Claude-Dock",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "Claude auf einen Blick: die nächsten geplanten Aufgaben der Desktop-App, das Nutzungslimit, laufende Sitzungen und ein Fokus-Timer.",
      "My day": "Mein Tag",
      "Claude live": "Claude live",
      "Team board": "Team-Board",
      "My tasks": "Meine Aufgaben",
      "Your own tasks from the team board: what is late, what is due today and what is left to sort.": "Ihre eigenen Aufgaben vom Team-Board: was überfällig ist, was heute fällig ist und was noch zu sortieren ist.",
      "Everything Claude on one page: your day, live chats, the team board and the usage limit.": "Alles zu Claude auf einer Seite: dein Tag, laufende Chats, das Team-Board und das Nutzungslimit.",
      "Today in one flow: calendar events, Claude's scheduled tasks, the song playing, the month and the weather.": "Der Tag in einem Fluss: Kalendertermine, geplante Aufgaben von Claude, der laufende Song, der Monat und das Wetter.",
      "What Claude is doing right now, your latest chats, the usage limit and a focus timer.": "Was Claude gerade tut, deine letzten Chats, das Nutzungslimit und ein Fokus-Timer.",
      "The team task board: your queue, everyone's progress today and what was asked three times.": "Das Aufgabenboard des Teams: deine Liste, der heutige Fortschritt aller und was dreimal angefragt wurde."
    }
  },
  "fr": {
    "strings": {
      "s.js.pageGlow": "Lueur rouge",
      "s.js.pageGlowHint": "Une douce lumière rouge qui dérive lentement derrière les widgets"
    },
    "catalog": {
      "Home deck": "Accueil",
      "Inbox": "Boîte de réception",
      "Your day at a glance: the time, the weather, what is next, your inbox, the team and Claude, with the song playing.": "Votre journée en un coup d'œil : l'heure, la météo, la suite, votre boîte de réception, l'équipe et Claude, avec le morceau en cours.",
      "The evening inbox triage: read each mail and the reply Claude drafted, and send it with two taps.": "Le tri du soir de la boîte de réception : lisez chaque e-mail et la réponse rédigée par Claude, puis envoyez-la en deux touches.",
      "Claude dock": "Dock Claude",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "Claude en un coup d’œil : les prochaines tâches planifiées de l’app de bureau, la limite d’utilisation, les sessions en cours et un minuteur de concentration.",
      "My day": "Ma journée",
      "Claude live": "Claude en direct",
      "Team board": "Tableau d'équipe",
      "My tasks": "Mes tâches",
      "Your own tasks from the team board: what is late, what is due today and what is left to sort.": "Vos propres tâches du tableau d'équipe : ce qui est en retard, ce qui est dû aujourd'hui et ce qui reste à trier.",
      "Everything Claude on one page: your day, live chats, the team board and the usage limit.": "Tout Claude sur une page : votre journée, les discussions en cours, le tableau d'équipe et la limite d'utilisation.",
      "Today in one flow: calendar events, Claude's scheduled tasks, the song playing, the month and the weather.": "La journée d'un seul flux : événements du calendrier, tâches planifiées de Claude, le morceau en cours, le mois et la météo.",
      "What Claude is doing right now, your latest chats, the usage limit and a focus timer.": "Ce que fait Claude en ce moment, vos dernières discussions, la limite d'utilisation et un minuteur de concentration.",
      "The team task board: your queue, everyone's progress today and what was asked three times.": "Le tableau des tâches de l'équipe : votre file, l'avancement de chacun aujourd'hui et ce qui a été demandé trois fois."
    }
  },
  "es": {
    "strings": {
      "s.js.pageGlow": "Brillo rojo",
      "s.js.pageGlowHint": "Luz roja suave que se desplaza despacio detrás de los widgets"
    },
    "catalog": {
      "Home deck": "Inicio",
      "Inbox": "Bandeja de entrada",
      "Your day at a glance: the time, the weather, what is next, your inbox, the team and Claude, with the song playing.": "Tu día de un vistazo: la hora, el tiempo, lo siguiente, tu bandeja de entrada, el equipo y Claude, con la canción que suena.",
      "The evening inbox triage: read each mail and the reply Claude drafted, and send it with two taps.": "La revisión nocturna de la bandeja de entrada: lee cada correo y la respuesta que redactó Claude, y envíala con dos toques.",
      "Claude dock": "Dock de Claude",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "Claude de un vistazo: las próximas tareas programadas de la app de escritorio, el límite de uso, las sesiones activas y un temporizador de concentración.",
      "My day": "Mi día",
      "Claude live": "Claude en vivo",
      "Team board": "Tablero del equipo",
      "My tasks": "Mis tareas",
      "Your own tasks from the team board: what is late, what is due today and what is left to sort.": "Tus propias tareas del tablero del equipo: lo atrasado, lo que vence hoy y lo que queda por ordenar.",
      "Everything Claude on one page: your day, live chats, the team board and the usage limit.": "Todo Claude en una página: tu día, chats en curso, el tablero del equipo y el límite de uso.",
      "Today in one flow: calendar events, Claude's scheduled tasks, the song playing, the month and the weather.": "El día en un solo flujo: eventos del calendario, tareas programadas de Claude, la canción que suena, el mes y el tiempo.",
      "What Claude is doing right now, your latest chats, the usage limit and a focus timer.": "Lo que Claude hace ahora mismo, tus últimos chats, el límite de uso y un temporizador de concentración.",
      "The team task board: your queue, everyone's progress today and what was asked three times.": "El tablero de tareas del equipo: tu cola, el progreso de hoy de cada uno y lo que se pidió tres veces."
    }
  },
  "it": {
    "strings": {
      "s.js.pageGlow": "Bagliore rosso",
      "s.js.pageGlowHint": "Luce rossa morbida che scorre lenta dietro i widget"
    },
    "catalog": {
      "Home deck": "Home",
      "Inbox": "Posta in arrivo",
      "Your day at a glance: the time, the weather, what is next, your inbox, the team and Claude, with the song playing.": "La tua giornata a colpo d'occhio: l'ora, il meteo, cosa viene dopo, la posta in arrivo, il team e Claude, con il brano in riproduzione.",
      "The evening inbox triage: read each mail and the reply Claude drafted, and send it with two taps.": "Lo smistamento serale della posta: leggi ogni email e la risposta scritta da Claude, e inviala con due tocchi.",
      "Claude dock": "Dock di Claude",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "Claude a colpo d’occhio: le prossime attività pianificate dell’app desktop, il limite di utilizzo, le sessioni attive e un timer di concentrazione.",
      "My day": "La mia giornata",
      "Claude live": "Claude dal vivo",
      "Team board": "Bacheca del team",
      "My tasks": "Le mie attività",
      "Your own tasks from the team board: what is late, what is due today and what is left to sort.": "Le tue attività dalla bacheca del team: cosa è in ritardo, cosa scade oggi e cosa resta da smistare.",
      "Everything Claude on one page: your day, live chats, the team board and the usage limit.": "Tutto Claude in una pagina: la tua giornata, le chat in corso, la bacheca del team e il limite di utilizzo.",
      "Today in one flow: calendar events, Claude's scheduled tasks, the song playing, the month and the weather.": "La giornata in un unico flusso: eventi del calendario, attività pianificate di Claude, il brano in riproduzione, il mese e il meteo.",
      "What Claude is doing right now, your latest chats, the usage limit and a focus timer.": "Cosa sta facendo Claude adesso, le tue ultime chat, il limite di utilizzo e un timer di concentrazione.",
      "The team task board: your queue, everyone's progress today and what was asked three times.": "La bacheca delle attività del team: la tua coda, i progressi di oggi di tutti e ciò che è stato chiesto tre volte."
    }
  },
  "pt": {
    "strings": {
      "s.js.pageGlow": "Brilho vermelho",
      "s.js.pageGlowHint": "Luz vermelha suave que desliza devagar atrás dos widgets"
    },
    "catalog": {
      "Home deck": "Início",
      "Inbox": "Caixa de entrada",
      "Your day at a glance: the time, the weather, what is next, your inbox, the team and Claude, with the song playing.": "O seu dia num relance: a hora, o tempo, o que vem a seguir, a caixa de entrada, a equipa e o Claude, com a música a tocar.",
      "The evening inbox triage: read each mail and the reply Claude drafted, and send it with two taps.": "A triagem da caixa de entrada ao fim do dia: leia cada email e a resposta que o Claude redigiu, e envie com dois toques.",
      "Claude dock": "Dock do Claude",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "O Claude num relance: as próximas tarefas agendadas da app de computador, o limite de utilização, as sessões ativas e um temporizador de foco.",
      "My day": "O meu dia",
      "Claude live": "Claude ao vivo",
      "Team board": "Quadro da equipa",
      "My tasks": "As minhas tarefas",
      "Your own tasks from the team board: what is late, what is due today and what is left to sort.": "As suas próprias tarefas do quadro da equipa: o que está atrasado, o que vence hoje e o que falta organizar.",
      "Everything Claude on one page: your day, live chats, the team board and the usage limit.": "Tudo do Claude numa página: o seu dia, conversas em curso, o quadro da equipa e o limite de utilização.",
      "Today in one flow: calendar events, Claude's scheduled tasks, the song playing, the month and the weather.": "O dia num só fluxo: eventos do calendário, tarefas agendadas do Claude, a música a tocar, o mês e o tempo.",
      "What Claude is doing right now, your latest chats, the usage limit and a focus timer.": "O que o Claude está a fazer agora, as suas últimas conversas, o limite de utilização e um temporizador de foco.",
      "The team task board: your queue, everyone's progress today and what was asked three times.": "O quadro de tarefas da equipa: a sua fila, o progresso de hoje de cada um e o que foi pedido três vezes."
    }
  },
  "pt-BR": {
    "strings": {
      "s.js.pageGlow": "Brilho vermelho",
      "s.js.pageGlowHint": "Luz vermelha suave que desliza devagar atrás dos widgets"
    },
    "catalog": {
      "Home deck": "Início",
      "Inbox": "Caixa de entrada",
      "Your day at a glance: the time, the weather, what is next, your inbox, the team and Claude, with the song playing.": "Seu dia num relance: a hora, o clima, o que vem a seguir, sua caixa de entrada, a equipe e o Claude, com a música tocando.",
      "The evening inbox triage: read each mail and the reply Claude drafted, and send it with two taps.": "A triagem da caixa de entrada no fim do dia: leia cada e-mail e a resposta que o Claude escreveu, e envie com dois toques.",
      "Claude dock": "Dock do Claude",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "O Claude num relance: as próximas tarefas agendadas do app de desktop, o limite de uso, as sessões ativas e um timer de foco.",
      "My day": "Meu dia",
      "Claude live": "Claude ao vivo",
      "Team board": "Quadro da equipe",
      "My tasks": "Minhas tarefas",
      "Your own tasks from the team board: what is late, what is due today and what is left to sort.": "Suas próprias tarefas do quadro da equipe: o que está atrasado, o que vence hoje e o que falta organizar.",
      "Everything Claude on one page: your day, live chats, the team board and the usage limit.": "Tudo do Claude em uma página: seu dia, conversas em andamento, o quadro da equipe e o limite de uso.",
      "Today in one flow: calendar events, Claude's scheduled tasks, the song playing, the month and the weather.": "O dia em um só fluxo: eventos da agenda, tarefas agendadas do Claude, a música tocando, o mês e o clima.",
      "What Claude is doing right now, your latest chats, the usage limit and a focus timer.": "O que o Claude está fazendo agora, suas últimas conversas, o limite de uso e um timer de foco.",
      "The team task board: your queue, everyone's progress today and what was asked three times.": "O quadro de tarefas da equipe: sua fila, o progresso de hoje de cada um e o que foi pedido três vezes."
    }
  },
  "ro": {
    "strings": {
      "s.js.pageGlow": "Strălucire roșie",
      "s.js.pageGlowHint": "Lumină roșie blândă care plutește încet în spatele widgeturilor"
    },
    "catalog": {
      "Home deck": "Acasă",
      "Inbox": "Mesaje primite",
      "Your day at a glance: the time, the weather, what is next, your inbox, the team and Claude, with the song playing.": "Ziua ta dintr-o privire: ora, vremea, ce urmează, mesajele primite, echipa și Claude, cu melodia care rulează.",
      "The evening inbox triage: read each mail and the reply Claude drafted, and send it with two taps.": "Trierea de seară a mesajelor: citește fiecare e-mail și răspunsul scris de Claude și trimite-l cu două atingeri.",
      "Claude dock": "Dock Claude",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "Claude dintr-o privire: următoarele sarcini programate ale aplicației desktop, limita de utilizare, sesiunile active și un cronometru de concentrare.",
      "My day": "Ziua mea",
      "Claude live": "Claude live",
      "Team board": "Panoul echipei",
      "My tasks": "Sarcinile mele",
      "Your own tasks from the team board: what is late, what is due today and what is left to sort.": "Sarcinile tale de pe panoul echipei: ce a întârziat, ce este scadent azi și ce mai e de sortat.",
      "Everything Claude on one page: your day, live chats, the team board and the usage limit.": "Tot ce ține de Claude pe o pagină: ziua ta, conversațiile în curs, panoul echipei și limita de utilizare.",
      "Today in one flow: calendar events, Claude's scheduled tasks, the song playing, the month and the weather.": "Ziua într-un singur flux: evenimentele din calendar, sarcinile programate ale lui Claude, melodia care cântă, luna și vremea.",
      "What Claude is doing right now, your latest chats, the usage limit and a focus timer.": "Ce face Claude chiar acum, ultimele tale conversații, limita de utilizare și un cronometru de concentrare.",
      "The team task board: your queue, everyone's progress today and what was asked three times.": "Panoul de sarcini al echipei: lista ta, progresul de azi al fiecăruia și ce s-a cerut de trei ori."
    }
  },
  "nl": {
    "strings": {
      "s.js.pageGlow": "Rode gloed",
      "s.js.pageGlowHint": "Zacht rood licht dat langzaam achter de widgets drijft"
    },
    "catalog": {
      "Home deck": "Start",
      "Inbox": "Inbox",
      "Your day at a glance: the time, the weather, what is next, your inbox, the team and Claude, with the song playing.": "Je dag in één oogopslag: de tijd, het weer, wat er komt, je inbox, het team en Claude, met het nummer dat speelt.",
      "The evening inbox triage: read each mail and the reply Claude drafted, and send it with two taps.": "De avondlijke inbox-triage: lees elke mail en het antwoord dat Claude schreef, en verstuur het met twee tikken.",
      "Claude dock": "Claude-dock",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "Claude in één oogopslag: de volgende geplande taken van de desktop-app, de gebruikslimiet, actieve sessies en een focustimer.",
      "My day": "Mijn dag",
      "Claude live": "Claude live",
      "Team board": "Teambord",
      "My tasks": "Mijn taken",
      "Your own tasks from the team board: what is late, what is due today and what is left to sort.": "Je eigen taken van het teambord: wat te laat is, wat vandaag moet en wat nog gesorteerd moet worden.",
      "Everything Claude on one page: your day, live chats, the team board and the usage limit.": "Alles van Claude op één pagina: je dag, lopende chats, het teambord en de gebruikslimiet.",
      "Today in one flow: calendar events, Claude's scheduled tasks, the song playing, the month and the weather.": "De dag in één stroom: agenda-afspraken, geplande taken van Claude, het nummer dat speelt, de maand en het weer.",
      "What Claude is doing right now, your latest chats, the usage limit and a focus timer.": "Wat Claude nu doet, je laatste chats, de gebruikslimiet en een focustimer.",
      "The team task board: your queue, everyone's progress today and what was asked three times.": "Het takenbord van het team: jouw lijst, ieders voortgang van vandaag en wat drie keer is gevraagd."
    }
  },
  "pl": {
    "strings": {
      "s.js.pageGlow": "Czerwona poświata",
      "s.js.pageGlowHint": "Miękkie czerwone światło, które powoli dryfuje za widżetami"
    },
    "catalog": {
      "Home deck": "Start",
      "Inbox": "Skrzynka odbiorcza",
      "Your day at a glance: the time, the weather, what is next, your inbox, the team and Claude, with the song playing.": "Twój dzień w skrócie: godzina, pogoda, co dalej, skrzynka odbiorcza, zespół i Claude, z grającym utworem.",
      "The evening inbox triage: read each mail and the reply Claude drafted, and send it with two taps.": "Wieczorny przegląd skrzynki: przeczytaj każdy e-mail i odpowiedź napisaną przez Claude i wyślij ją dwoma dotknięciami.",
      "Claude dock": "Dok Claude",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "Claude w skrócie: najbliższe zaplanowane zadania aplikacji desktopowej, limit użycia, aktywne sesje i minutnik skupienia.",
      "My day": "Mój dzień",
      "Claude live": "Claude na żywo",
      "Team board": "Tablica zespołu",
      "My tasks": "Moje zadania",
      "Your own tasks from the team board: what is late, what is due today and what is left to sort.": "Twoje zadania z tablicy zespołu: co jest spóźnione, co jest na dziś i co zostało do posortowania.",
      "Everything Claude on one page: your day, live chats, the team board and the usage limit.": "Wszystko o Claude na jednej stronie: twój dzień, trwające czaty, tablica zespołu i limit użycia.",
      "Today in one flow: calendar events, Claude's scheduled tasks, the song playing, the month and the weather.": "Dzień w jednym ciągu: wydarzenia z kalendarza, zaplanowane zadania Claude, grający utwór, miesiąc i pogoda.",
      "What Claude is doing right now, your latest chats, the usage limit and a focus timer.": "Co Claude robi w tej chwili, twoje ostatnie czaty, limit użycia i minutnik skupienia.",
      "The team task board: your queue, everyone's progress today and what was asked three times.": "Tablica zadań zespołu: twoja kolejka, dzisiejsze postępy wszystkich i to, o co proszono trzy razy."
    }
  },
  "ru": {
    "strings": {
      "s.js.pageGlow": "Красное свечение",
      "s.js.pageGlowHint": "Мягкий красный свет медленно плывёт за виджетами"
    },
    "catalog": {
      "Home deck": "Главная",
      "Inbox": "Входящие",
      "Your day at a glance: the time, the weather, what is next, your inbox, the team and Claude, with the song playing.": "Ваш день одним взглядом: время, погода, что дальше, входящие, команда и Claude, с играющей песней.",
      "The evening inbox triage: read each mail and the reply Claude drafted, and send it with two taps.": "Вечерний разбор почты: читайте каждое письмо и ответ, написанный Claude, и отправляйте его двумя касаниями.",
      "Claude dock": "Док Claude",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "Claude с одного взгляда: ближайшие запланированные задачи настольного приложения, лимит использования, активные сеансы и таймер фокуса.",
      "My day": "Мой день",
      "Claude live": "Claude сейчас",
      "Team board": "Доска команды",
      "My tasks": "Мои задачи",
      "Your own tasks from the team board: what is late, what is due today and what is left to sort.": "Ваши задачи с доски команды: что просрочено, что нужно сделать сегодня и что осталось разобрать.",
      "Everything Claude on one page: your day, live chats, the team board and the usage limit.": "Всё о Claude на одной странице: ваш день, текущие чаты, доска команды и лимит использования.",
      "Today in one flow: calendar events, Claude's scheduled tasks, the song playing, the month and the weather.": "День одним потоком: события календаря, запланированные задачи Claude, играющая песня, месяц и погода.",
      "What Claude is doing right now, your latest chats, the usage limit and a focus timer.": "Что Claude делает прямо сейчас, ваши последние чаты, лимит использования и таймер фокуса.",
      "The team task board: your queue, everyone's progress today and what was asked three times.": "Доска задач команды: ваша очередь, сегодняшний прогресс каждого и то, о чём просили трижды."
    }
  },
  "el": {
    "strings": {
      "s.js.pageGlow": "Κόκκινη λάμψη",
      "s.js.pageGlowHint": "Απαλό κόκκινο φως που κινείται αργά πίσω από τα widget"
    },
    "catalog": {
      "Home deck": "Αρχική",
      "Inbox": "Εισερχόμενα",
      "Your day at a glance: the time, the weather, what is next, your inbox, the team and Claude, with the song playing.": "Η μέρα σας με μια ματιά: η ώρα, ο καιρός, τι ακολουθεί, τα εισερχόμενα, η ομάδα και το Claude, με το τραγούδι που παίζει.",
      "The evening inbox triage: read each mail and the reply Claude drafted, and send it with two taps.": "Η βραδινή διαλογή εισερχομένων: διαβάστε κάθε μήνυμα και την απάντηση που έγραψε το Claude και στείλτε τη με δύο αγγίγματα.",
      "Claude dock": "Dock του Claude",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "Το Claude με μια ματιά: οι επόμενες προγραμματισμένες εργασίες της εφαρμογής υπολογιστή, το όριο χρήσης, οι ενεργές συνεδρίες και ένα χρονόμετρο συγκέντρωσης.",
      "My day": "Η μέρα μου",
      "Claude live": "Claude ζωντανά",
      "Team board": "Πίνακας ομάδας",
      "My tasks": "Οι εργασίες μου",
      "Your own tasks from the team board: what is late, what is due today and what is left to sort.": "Οι δικές σας εργασίες από τον πίνακα της ομάδας: τι έχει καθυστερήσει, τι λήγει σήμερα και τι μένει να ταξινομηθεί.",
      "Everything Claude on one page: your day, live chats, the team board and the usage limit.": "Όλα για το Claude σε μία σελίδα: η μέρα σας, οι τρέχουσες συνομιλίες, ο πίνακας της ομάδας και το όριο χρήσης.",
      "Today in one flow: calendar events, Claude's scheduled tasks, the song playing, the month and the weather.": "Η μέρα σε μία ροή: συμβάντα ημερολογίου, προγραμματισμένες εργασίες του Claude, το τραγούδι που παίζει, ο μήνας και ο καιρός.",
      "What Claude is doing right now, your latest chats, the usage limit and a focus timer.": "Τι κάνει το Claude αυτή τη στιγμή, οι τελευταίες συνομιλίες σας, το όριο χρήσης και ένα χρονόμετρο συγκέντρωσης.",
      "The team task board: your queue, everyone's progress today and what was asked three times.": "Ο πίνακας εργασιών της ομάδας: η λίστα σας, η σημερινή πρόοδος όλων και ό,τι ζητήθηκε τρεις φορές."
    }
  },
  "vi": {
    "strings": {
      "s.js.pageGlow": "Ánh đỏ",
      "s.js.pageGlowHint": "Ánh sáng đỏ dịu trôi chậm phía sau các tiện ích"
    },
    "catalog": {
      "Home deck": "Trang chủ",
      "Inbox": "Hộp thư đến",
      "Your day at a glance: the time, the weather, what is next, your inbox, the team and Claude, with the song playing.": "Ngày của bạn trong một cái nhìn: giờ, thời tiết, việc tiếp theo, hộp thư, nhóm và Claude, kèm bài hát đang phát.",
      "The evening inbox triage: read each mail and the reply Claude drafted, and send it with two taps.": "Phân loại hộp thư buổi tối: đọc từng thư và câu trả lời Claude đã soạn, rồi gửi bằng hai lần chạm.",
      "Claude dock": "Bảng Claude",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "Claude trong nháy mắt: các tác vụ đã lên lịch tiếp theo của ứng dụng máy tính, giới hạn sử dụng, các phiên đang chạy và bộ hẹn giờ tập trung.",
      "My day": "Ngày của tôi",
      "Claude live": "Claude trực tiếp",
      "Team board": "Bảng nhóm",
      "My tasks": "Việc của tôi",
      "Your own tasks from the team board: what is late, what is due today and what is left to sort.": "Việc của riêng bạn trên bảng nhóm: việc trễ hạn, việc đến hạn hôm nay và việc còn phải phân loại.",
      "Everything Claude on one page: your day, live chats, the team board and the usage limit.": "Mọi thứ về Claude trên một trang: ngày của bạn, các cuộc trò chuyện đang chạy, bảng nhóm và giới hạn sử dụng.",
      "Today in one flow: calendar events, Claude's scheduled tasks, the song playing, the month and the weather.": "Cả ngày trong một dòng: sự kiện lịch, tác vụ đã lên lịch của Claude, bài hát đang phát, tháng và thời tiết.",
      "What Claude is doing right now, your latest chats, the usage limit and a focus timer.": "Claude đang làm gì ngay lúc này, các cuộc trò chuyện gần nhất, giới hạn sử dụng và đồng hồ tập trung.",
      "The team task board: your queue, everyone's progress today and what was asked three times.": "Bảng công việc của nhóm: hàng đợi của bạn, tiến độ hôm nay của mọi người và những việc đã được nhắc ba lần."
    }
  },
  "zh": {
    "strings": {
      "s.js.pageGlow": "红色光晕",
      "s.js.pageGlowHint": "柔和的红光在小组件后面缓缓流动"
    },
    "catalog": {
      "Home deck": "主页",
      "Inbox": "收件箱",
      "Your day at a glance: the time, the weather, what is next, your inbox, the team and Claude, with the song playing.": "一眼看清今天：时间、天气、接下来的事、收件箱、团队和 Claude，还有正在播放的歌曲。",
      "The evening inbox triage: read each mail and the reply Claude drafted, and send it with two taps.": "晚间收件箱整理：阅读每封邮件和 Claude 起草的回复，轻点两下即可发送。",
      "Claude dock": "Claude 面板",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "一眼看清 Claude：桌面应用接下来的计划任务、用量限制、正在进行的会话和专注计时器。",
      "My day": "我的一天",
      "Claude live": "Claude 实时",
      "Team board": "团队看板",
      "My tasks": "我的任务",
      "Your own tasks from the team board: what is late, what is due today and what is left to sort.": "团队看板上你自己的任务：哪些已逾期、哪些今天到期，以及哪些还待整理。",
      "Everything Claude on one page: your day, live chats, the team board and the usage limit.": "Claude 的一切尽在一页：你的一天、进行中的对话、团队看板和用量限制。",
      "Today in one flow: calendar events, Claude's scheduled tasks, the song playing, the month and the weather.": "一天尽在一条时间线：日历事件、Claude 的定时任务、正在播放的歌曲、月历和天气。",
      "What Claude is doing right now, your latest chats, the usage limit and a focus timer.": "Claude 此刻在做什么、你最近的对话、用量限制和专注计时器。",
      "The team task board: your queue, everyone's progress today and what was asked three times.": "团队任务看板：你的待办、每个人今天的进度，以及被催了三次的事项。"
    }
  },
  "ja": {
    "strings": {
      "s.js.pageGlow": "赤い光",
      "s.js.pageGlowHint": "ウィジェットの後ろをゆっくり漂うやわらかな赤い光"
    },
    "catalog": {
      "Home deck": "ホーム",
      "Inbox": "受信トレイ",
      "Your day at a glance: the time, the weather, what is next, your inbox, the team and Claude, with the song playing.": "今日をひと目で：時刻、天気、次の予定、受信トレイ、チーム、Claude、そして再生中の曲。",
      "The evening inbox triage: read each mail and the reply Claude drafted, and send it with two taps.": "夜の受信トレイ整理：各メールと Claude が書いた返信を読み、2回タップで送信。",
      "Claude dock": "Claude ドック",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "Claude をひと目で：デスクトップアプリの次の予定タスク、使用量の上限、実行中のセッション、集中タイマー。",
      "My day": "今日の予定",
      "Claude live": "Claude ライブ",
      "Team board": "チームボード",
      "My tasks": "自分のタスク",
      "Your own tasks from the team board: what is late, what is due today and what is left to sort.": "チームボード上の自分のタスク：期限切れのもの、今日が期限のもの、まだ仕分けが必要なもの。",
      "Everything Claude on one page: your day, live chats, the team board and the usage limit.": "Claude のすべてを1ページに：今日の予定、進行中のチャット、チームボード、利用上限。",
      "Today in one flow: calendar events, Claude's scheduled tasks, the song playing, the month and the weather.": "今日をひとつの流れで：カレンダーの予定、Claude のスケジュールタスク、再生中の曲、月のカレンダー、天気。",
      "What Claude is doing right now, your latest chats, the usage limit and a focus timer.": "Claude が今していること、最近のチャット、利用上限、集中タイマー。",
      "The team task board: your queue, everyone's progress today and what was asked three times.": "チームのタスクボード：あなたのキュー、全員の今日の進み具合、3回頼まれたこと。"
    }
  },
  "ko": {
    "strings": {
      "s.js.pageGlow": "붉은 빛",
      "s.js.pageGlowHint": "위젯 뒤에서 천천히 흐르는 부드러운 붉은 빛"
    },
    "catalog": {
      "Home deck": "홈",
      "Inbox": "받은편지함",
      "Your day at a glance: the time, the weather, what is next, your inbox, the team and Claude, with the song playing.": "하루를 한눈에: 시간, 날씨, 다음 일정, 받은편지함, 팀과 Claude, 재생 중인 노래까지.",
      "The evening inbox triage: read each mail and the reply Claude drafted, and send it with two taps.": "저녁 받은편지함 정리: 각 메일과 Claude가 작성한 답장을 읽고 두 번 탭해 보냅니다.",
      "Claude dock": "Claude 독",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "Claude를 한눈에: 데스크톱 앱의 다음 예약 작업, 사용 한도, 진행 중인 세션, 집중 타이머.",
      "My day": "나의 하루",
      "Claude live": "Claude 라이브",
      "Team board": "팀 보드",
      "My tasks": "내 작업",
      "Your own tasks from the team board: what is late, what is due today and what is left to sort.": "팀 보드의 내 작업: 늦은 일, 오늘 마감인 일, 아직 분류할 일.",
      "Everything Claude on one page: your day, live chats, the team board and the usage limit.": "Claude의 모든 것을 한 페이지에: 하루 일정, 진행 중인 채팅, 팀 보드, 사용 한도.",
      "Today in one flow: calendar events, Claude's scheduled tasks, the song playing, the month and the weather.": "하루를 하나의 흐름으로: 캘린더 일정, Claude 예약 작업, 재생 중인 노래, 월간 달력, 날씨.",
      "What Claude is doing right now, your latest chats, the usage limit and a focus timer.": "Claude가 지금 하고 있는 일, 최근 채팅, 사용 한도, 집중 타이머.",
      "The team task board: your queue, everyone's progress today and what was asked three times.": "팀 작업 보드: 내 대기열, 오늘 모두의 진행 상황, 세 번 요청된 일."
    }
  },
  "id": {
    "strings": {
      "s.js.pageGlow": "Cahaya merah",
      "s.js.pageGlowHint": "Cahaya merah lembut yang bergerak pelan di balik widget"
    },
    "catalog": {
      "Home deck": "Beranda",
      "Inbox": "Kotak masuk",
      "Your day at a glance: the time, the weather, what is next, your inbox, the team and Claude, with the song playing.": "Hari Anda sekilas: waktu, cuaca, apa berikutnya, kotak masuk, tim dan Claude, dengan lagu yang diputar.",
      "The evening inbox triage: read each mail and the reply Claude drafted, and send it with two taps.": "Pemilahan kotak masuk sore hari: baca tiap email dan balasan yang ditulis Claude, lalu kirim dengan dua ketukan.",
      "Claude dock": "Dok Claude",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "Claude sekilas: tugas terjadwal berikutnya dari aplikasi desktop, batas penggunaan, sesi aktif, dan penghitung waktu fokus.",
      "My day": "Hariku",
      "Claude live": "Claude langsung",
      "Team board": "Papan tim",
      "My tasks": "Tugas saya",
      "Your own tasks from the team board: what is late, what is due today and what is left to sort.": "Tugas Anda sendiri dari papan tim: yang terlambat, yang jatuh tempo hari ini, dan yang masih perlu dipilah.",
      "Everything Claude on one page: your day, live chats, the team board and the usage limit.": "Semua tentang Claude dalam satu halaman: harimu, obrolan yang berjalan, papan tim, dan batas penggunaan.",
      "Today in one flow: calendar events, Claude's scheduled tasks, the song playing, the month and the weather.": "Hari ini dalam satu alur: acara kalender, tugas terjadwal Claude, lagu yang diputar, bulan ini, dan cuaca.",
      "What Claude is doing right now, your latest chats, the usage limit and a focus timer.": "Apa yang sedang dikerjakan Claude, obrolan terbarumu, batas penggunaan, dan timer fokus.",
      "The team task board: your queue, everyone's progress today and what was asked three times.": "Papan tugas tim: antreanmu, kemajuan semua orang hari ini, dan yang sudah diminta tiga kali."
    }
  },
  "th": {
    "strings": {
      "s.js.pageGlow": "แสงสีแดง",
      "s.js.pageGlowHint": "แสงสีแดงนุ่มนวลที่ลอยช้าๆ อยู่หลังวิดเจ็ต"
    },
    "catalog": {
      "Home deck": "หน้าหลัก",
      "Inbox": "กล่องจดหมาย",
      "Your day at a glance: the time, the weather, what is next, your inbox, the team and Claude, with the song playing.": "วันของคุณในพริบตา: เวลา อากาศ สิ่งที่จะมาถัดไป กล่องจดหมาย ทีม และ Claude พร้อมเพลงที่กำลังเล่น",
      "The evening inbox triage: read each mail and the reply Claude drafted, and send it with two taps.": "คัดแยกกล่องจดหมายช่วงเย็น: อ่านแต่ละอีเมลและคำตอบที่ Claude ร่างไว้ แล้วส่งด้วยการแตะสองครั้ง",
      "Claude dock": "แท่น Claude",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "ดู Claude ได้ในแวบเดียว: งานที่ตั้งเวลาไว้ถัดไปของแอปเดสก์ท็อป ขีดจำกัดการใช้งาน เซสชันที่กำลังทำงาน และตัวจับเวลาโฟกัส",
      "My day": "วันของฉัน",
      "Claude live": "Claude สด",
      "Team board": "บอร์ดทีม",
      "My tasks": "งานของฉัน",
      "Your own tasks from the team board: what is late, what is due today and what is left to sort.": "งานของคุณเองจากบอร์ดทีม: งานที่เลยกำหนด งานที่ครบกำหนดวันนี้ และงานที่ยังต้องคัดแยก",
      "Everything Claude on one page: your day, live chats, the team board and the usage limit.": "ทุกอย่างของ Claude ในหน้าเดียว: วันของคุณ แชทที่กำลังทำงาน บอร์ดทีม และขีดจำกัดการใช้งาน",
      "Today in one flow: calendar events, Claude's scheduled tasks, the song playing, the month and the weather.": "วันนี้ในสายเดียว: กิจกรรมในปฏิทิน งานตามกำหนดของ Claude เพลงที่กำลังเล่น เดือน และสภาพอากาศ",
      "What Claude is doing right now, your latest chats, the usage limit and a focus timer.": "สิ่งที่ Claude กำลังทำตอนนี้ แชทล่าสุดของคุณ ขีดจำกัดการใช้งาน และตัวจับเวลาโฟกัส",
      "The team task board: your queue, everyone's progress today and what was asked three times.": "บอร์ดงานของทีม: คิวของคุณ ความคืบหน้าวันนี้ของทุกคน และสิ่งที่ถูกขอถึงสามครั้ง"
    }
  },
  "uk": {
    "strings": {
      "s.js.pageGlow": "Червоне сяйво",
      "s.js.pageGlowHint": "М'яке червоне світло повільно пливе за віджетами"
    },
    "catalog": {
      "Home deck": "Головна",
      "Inbox": "Вхідні",
      "Your day at a glance: the time, the weather, what is next, your inbox, the team and Claude, with the song playing.": "Ваш день з одного погляду: час, погода, що далі, вхідні, команда і Claude, з піснею, що грає.",
      "The evening inbox triage: read each mail and the reply Claude drafted, and send it with two taps.": "Вечірній розбір пошти: читайте кожен лист і відповідь, написану Claude, та надсилайте її двома дотиками.",
      "Claude dock": "Док Claude",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "Claude з одного погляду: найближчі заплановані завдання застосунку для комп’ютера, ліміт використання, активні сеанси й таймер зосередження.",
      "My day": "Мій день",
      "Claude live": "Claude наживо",
      "Team board": "Дошка команди",
      "My tasks": "Мої завдання",
      "Your own tasks from the team board: what is late, what is due today and what is left to sort.": "Ваші завдання з дошки команди: що прострочено, що треба зробити сьогодні і що ще треба розібрати.",
      "Everything Claude on one page: your day, live chats, the team board and the usage limit.": "Усе про Claude на одній сторінці: ваш день, поточні чати, дошка команди та ліміт використання.",
      "Today in one flow: calendar events, Claude's scheduled tasks, the song playing, the month and the weather.": "День одним потоком: події календаря, заплановані завдання Claude, пісня, що грає, місяць і погода.",
      "What Claude is doing right now, your latest chats, the usage limit and a focus timer.": "Що Claude робить просто зараз, ваші останні чати, ліміт використання та таймер фокусу.",
      "The team task board: your queue, everyone's progress today and what was asked three times.": "Дошка завдань команди: ваша черга, сьогоднішній поступ кожного і те, про що просили тричі."
    }
  },
  "hi": {
    "strings": {
      "s.js.pageGlow": "लाल चमक",
      "s.js.pageGlowHint": "विजेट के पीछे धीरे-धीरे बहती हल्की लाल रोशनी"
    },
    "catalog": {
      "Home deck": "होम",
      "Inbox": "इनबॉक्स",
      "Your day at a glance: the time, the weather, what is next, your inbox, the team and Claude, with the song playing.": "आपका दिन एक नज़र में: समय, मौसम, आगे क्या है, आपका इनबॉक्स, टीम और Claude, साथ में चल रहा गाना।",
      "The evening inbox triage: read each mail and the reply Claude drafted, and send it with two taps.": "शाम की इनबॉक्स छंटाई: हर ईमेल और Claude का लिखा जवाब पढ़ें, और दो टैप में भेजें।",
      "Claude dock": "Claude डॉक",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "Claude एक नज़र में: डेस्कटॉप ऐप के अगले शेड्यूल किए गए काम, उपयोग सीमा, चल रहे सत्र और फ़ोकस टाइमर।",
      "My day": "मेरा दिन",
      "Claude live": "Claude लाइव",
      "Team board": "टीम बोर्ड",
      "My tasks": "मेरे काम",
      "Your own tasks from the team board: what is late, what is due today and what is left to sort.": "टीम बोर्ड से आपके अपने काम: क्या देर से है, आज क्या करना है और क्या छाँटना बाकी है।",
      "Everything Claude on one page: your day, live chats, the team board and the usage limit.": "Claude की हर चीज़ एक पेज पर: आपका दिन, चल रही चैट, टीम बोर्ड और उपयोग सीमा।",
      "Today in one flow: calendar events, Claude's scheduled tasks, the song playing, the month and the weather.": "आज का दिन एक ही धारा में: कैलेंडर इवेंट, Claude के शेड्यूल किए गए काम, चल रहा गाना, महीना और मौसम।",
      "What Claude is doing right now, your latest chats, the usage limit and a focus timer.": "Claude अभी क्या कर रहा है, आपकी हाल की चैट, उपयोग सीमा और एक फ़ोकस टाइमर।",
      "The team task board: your queue, everyone's progress today and what was asked three times.": "टीम का टास्क बोर्ड: आपकी कतार, आज सबकी प्रगति और जो तीन बार मांगा गया।"
    }
  },
  "cs": {
    "strings": {
      "s.js.pageGlow": "Červená záře",
      "s.js.pageGlowHint": "Jemné červené světlo, které pomalu pluje za widgety"
    },
    "catalog": {
      "Home deck": "Domů",
      "Inbox": "Doručená pošta",
      "Your day at a glance: the time, the weather, what is next, your inbox, the team and Claude, with the song playing.": "Váš den na první pohled: čas, počasí, co přijde dál, doručená pošta, tým a Claude, s hrající skladbou.",
      "The evening inbox triage: read each mail and the reply Claude drafted, and send it with two taps.": "Večerní třídění pošty: přečtěte si každý e-mail a odpověď, kterou napsal Claude, a odešlete ji dvěma klepnutími.",
      "Claude dock": "Dok Claude",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "Claude na první pohled: další naplánované úlohy desktopové aplikace, limit využití, běžící relace a časovač soustředění.",
      "My day": "Můj den",
      "Claude live": "Claude živě",
      "Team board": "Týmová nástěnka",
      "My tasks": "Moje úkoly",
      "Your own tasks from the team board: what is late, what is due today and what is left to sort.": "Vaše vlastní úkoly z týmové nástěnky: co je po termínu, co je na dnes a co zbývá roztřídit.",
      "Everything Claude on one page: your day, live chats, the team board and the usage limit.": "Vše o Claude na jedné stránce: váš den, probíhající chaty, týmová nástěnka a limit využití.",
      "Today in one flow: calendar events, Claude's scheduled tasks, the song playing, the month and the weather.": "Den v jednom proudu: události z kalendáře, naplánované úlohy Claude, hrající skladba, měsíc a počasí.",
      "What Claude is doing right now, your latest chats, the usage limit and a focus timer.": "Co Claude právě dělá, vaše poslední chaty, limit využití a časovač soustředění.",
      "The team task board: your queue, everyone's progress today and what was asked three times.": "Týmová nástěnka úkolů: vaše fronta, dnešní pokrok všech a co bylo žádáno třikrát."
    }
  },
  "ar": {
    "strings": {
      "s.js.pageGlow": "توهج أحمر",
      "s.js.pageGlowHint": "ضوء أحمر ناعم ينساب ببطء خلف الأدوات"
    },
    "catalog": {
      "Home deck": "الرئيسية",
      "Inbox": "البريد الوارد",
      "Your day at a glance: the time, the weather, what is next, your inbox, the team and Claude, with the song playing.": "يومك في لمحة: الوقت والطقس وما التالي وبريدك الوارد والفريق وClaude، مع الأغنية التي تُشغَّل.",
      "The evening inbox triage: read each mail and the reply Claude drafted, and send it with two taps.": "فرز البريد الوارد المسائي: اقرأ كل رسالة والرد الذي كتبه Claude، وأرسله بلمستين.",
      "Claude dock": "منصة Claude",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "Claude بنظرة واحدة: المهام المجدولة التالية في تطبيق سطح المكتب، وحد الاستخدام، والجلسات الجارية، ومؤقّت التركيز.",
      "My day": "يومي",
      "Claude live": "Claude مباشرة",
      "Team board": "لوحة الفريق",
      "My tasks": "مهامي",
      "Your own tasks from the team board: what is late, what is due today and what is left to sort.": "مهامك الخاصة من لوحة الفريق: ما تأخر، وما يستحق اليوم، وما بقي للفرز.",
      "Everything Claude on one page: your day, live chats, the team board and the usage limit.": "كل ما يخص Claude في صفحة واحدة: يومك، والمحادثات الجارية، ولوحة الفريق، وحد الاستخدام.",
      "Today in one flow: calendar events, Claude's scheduled tasks, the song playing, the month and the weather.": "اليوم في تدفق واحد: أحداث التقويم، ومهام Claude المجدولة، والأغنية قيد التشغيل، والشهر، والطقس.",
      "What Claude is doing right now, your latest chats, the usage limit and a focus timer.": "ما يفعله Claude الآن، وآخر محادثاتك، وحد الاستخدام، ومؤقت للتركيز.",
      "The team task board: your queue, everyone's progress today and what was asked three times.": "لوحة مهام الفريق: قائمتك، وتقدم الجميع اليوم، وما طُلب ثلاث مرات."
    }
  },
  "zh-Hant": {
    "strings": {
      "s.js.pageGlow": "紅色光暈",
      "s.js.pageGlowHint": "柔和的紅光在小工具後面緩緩流動"
    },
    "catalog": {
      "Home deck": "主頁",
      "Inbox": "收件匣",
      "Your day at a glance: the time, the weather, what is next, your inbox, the team and Claude, with the song playing.": "一眼看清今天：時間、天氣、接下來的事、收件匣、團隊和 Claude，還有正在播放的歌曲。",
      "The evening inbox triage: read each mail and the reply Claude drafted, and send it with two taps.": "晚間收件匣整理：閱讀每封郵件和 Claude 起草的回覆，輕點兩下即可傳送。",
      "Claude dock": "Claude 面板",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "一眼看清 Claude：桌面 App 接下來的排程工作、用量上限、進行中的工作階段和專注計時器。",
      "My day": "我的一天",
      "Claude live": "Claude 即時",
      "Team board": "團隊看板",
      "My tasks": "我的任務",
      "Your own tasks from the team board: what is late, what is due today and what is left to sort.": "團隊看板上你自己的任務：哪些已逾期、哪些今天到期，以及哪些還待整理。",
      "Everything Claude on one page: your day, live chats, the team board and the usage limit.": "Claude 的一切盡在一頁：你的一天、進行中的對話、團隊看板和用量限制。",
      "Today in one flow: calendar events, Claude's scheduled tasks, the song playing, the month and the weather.": "一天盡在一條時間線：行事曆活動、Claude 的排程任務、正在播放的歌曲、月曆和天氣。",
      "What Claude is doing right now, your latest chats, the usage limit and a focus timer.": "Claude 此刻在做什麼、你最近的對話、用量限制和專注計時器。",
      "The team task board: your queue, everyone's progress today and what was asked three times.": "團隊任務看板：你的待辦、每個人今天的進度，以及被催了三次的事項。"
    }
  }
}));
