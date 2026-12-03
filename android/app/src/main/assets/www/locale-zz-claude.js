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
    "catalog": {
      "Claude dock": "Claude dock",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.",
      "My day": "My day",
      "Claude live": "Claude live",
      "Team board": "Team board",
      "Everything Claude on one page: your day, live chats, the team board and the usage limit.": "Everything Claude on one page: your day, live chats, the team board and the usage limit.",
      "Today in one flow: calendar events, Claude's scheduled tasks, the song playing, the month and the weather.": "Today in one flow: calendar events, Claude's scheduled tasks, the song playing, the month and the weather.",
      "What Claude is doing right now, your latest chats, the usage limit and a focus timer.": "What Claude is doing right now, your latest chats, the usage limit and a focus timer.",
      "The team task board: your queue, everyone's progress today and what was asked three times.": "The team task board: your queue, everyone's progress today and what was asked three times."
    }
  },
  "tr": {
    "catalog": {
      "Claude dock": "Claude paneli",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "Claude'a tek bakışta: masaüstü uygulamasının sıradaki zamanlanmış görevleri, kullanım sınırı, canlı oturumlar ve odak zamanlayıcısı.",
      "My day": "Günüm",
      "Claude live": "Claude canlı",
      "Team board": "Ekip panosu",
      "Everything Claude on one page: your day, live chats, the team board and the usage limit.": "Claude ile ilgili her şey tek sayfada: gününüz, canlı sohbetler, ekip panosu ve kullanım sınırı.",
      "Today in one flow: calendar events, Claude's scheduled tasks, the song playing, the month and the weather.": "Bugün tek akışta: takvim etkinlikleri, Claude'un zamanlanmış görevleri, çalan şarkı, ay ve hava durumu.",
      "What Claude is doing right now, your latest chats, the usage limit and a focus timer.": "Claude'un şu anda ne yaptığı, son sohbetleriniz, kullanım sınırı ve bir odak zamanlayıcısı.",
      "The team task board: your queue, everyone's progress today and what was asked three times.": "Ekip görev panosu: sıranız, herkesin bugünkü ilerlemesi ve üç kez istenenler."
    }
  },
  "de": {
    "catalog": {
      "Claude dock": "Claude-Dock",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "Claude auf einen Blick: die nächsten geplanten Aufgaben der Desktop-App, das Nutzungslimit, laufende Sitzungen und ein Fokus-Timer.",
      "My day": "Mein Tag",
      "Claude live": "Claude live",
      "Team board": "Team-Board",
      "Everything Claude on one page: your day, live chats, the team board and the usage limit.": "Alles zu Claude auf einer Seite: dein Tag, laufende Chats, das Team-Board und das Nutzungslimit.",
      "Today in one flow: calendar events, Claude's scheduled tasks, the song playing, the month and the weather.": "Der Tag in einem Fluss: Kalendertermine, geplante Aufgaben von Claude, der laufende Song, der Monat und das Wetter.",
      "What Claude is doing right now, your latest chats, the usage limit and a focus timer.": "Was Claude gerade tut, deine letzten Chats, das Nutzungslimit und ein Fokus-Timer.",
      "The team task board: your queue, everyone's progress today and what was asked three times.": "Das Aufgabenboard des Teams: deine Liste, der heutige Fortschritt aller und was dreimal angefragt wurde."
    }
  },
  "fr": {
    "catalog": {
      "Claude dock": "Dock Claude",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "Claude en un coup d’œil : les prochaines tâches planifiées de l’app de bureau, la limite d’utilisation, les sessions en cours et un minuteur de concentration.",
      "My day": "Ma journée",
      "Claude live": "Claude en direct",
      "Team board": "Tableau d'équipe",
      "Everything Claude on one page: your day, live chats, the team board and the usage limit.": "Tout Claude sur une page : votre journée, les discussions en cours, le tableau d'équipe et la limite d'utilisation.",
      "Today in one flow: calendar events, Claude's scheduled tasks, the song playing, the month and the weather.": "La journée d'un seul flux : événements du calendrier, tâches planifiées de Claude, le morceau en cours, le mois et la météo.",
      "What Claude is doing right now, your latest chats, the usage limit and a focus timer.": "Ce que fait Claude en ce moment, vos dernières discussions, la limite d'utilisation et un minuteur de concentration.",
      "The team task board: your queue, everyone's progress today and what was asked three times.": "Le tableau des tâches de l'équipe : votre file, l'avancement de chacun aujourd'hui et ce qui a été demandé trois fois."
    }
  },
  "es": {
    "catalog": {
      "Claude dock": "Dock de Claude",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "Claude de un vistazo: las próximas tareas programadas de la app de escritorio, el límite de uso, las sesiones activas y un temporizador de concentración.",
      "My day": "Mi día",
      "Claude live": "Claude en vivo",
      "Team board": "Tablero del equipo",
      "Everything Claude on one page: your day, live chats, the team board and the usage limit.": "Todo Claude en una página: tu día, chats en curso, el tablero del equipo y el límite de uso.",
      "Today in one flow: calendar events, Claude's scheduled tasks, the song playing, the month and the weather.": "El día en un solo flujo: eventos del calendario, tareas programadas de Claude, la canción que suena, el mes y el tiempo.",
      "What Claude is doing right now, your latest chats, the usage limit and a focus timer.": "Lo que Claude hace ahora mismo, tus últimos chats, el límite de uso y un temporizador de concentración.",
      "The team task board: your queue, everyone's progress today and what was asked three times.": "El tablero de tareas del equipo: tu cola, el progreso de hoy de cada uno y lo que se pidió tres veces."
    }
  },
  "it": {
    "catalog": {
      "Claude dock": "Dock di Claude",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "Claude a colpo d’occhio: le prossime attività pianificate dell’app desktop, il limite di utilizzo, le sessioni attive e un timer di concentrazione.",
      "My day": "La mia giornata",
      "Claude live": "Claude dal vivo",
      "Team board": "Bacheca del team",
      "Everything Claude on one page: your day, live chats, the team board and the usage limit.": "Tutto Claude in una pagina: la tua giornata, le chat in corso, la bacheca del team e il limite di utilizzo.",
      "Today in one flow: calendar events, Claude's scheduled tasks, the song playing, the month and the weather.": "La giornata in un unico flusso: eventi del calendario, attività pianificate di Claude, il brano in riproduzione, il mese e il meteo.",
      "What Claude is doing right now, your latest chats, the usage limit and a focus timer.": "Cosa sta facendo Claude adesso, le tue ultime chat, il limite di utilizzo e un timer di concentrazione.",
      "The team task board: your queue, everyone's progress today and what was asked three times.": "La bacheca delle attività del team: la tua coda, i progressi di oggi di tutti e ciò che è stato chiesto tre volte."
    }
  },
  "pt": {
    "catalog": {
      "Claude dock": "Dock do Claude",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "O Claude num relance: as próximas tarefas agendadas da app de computador, o limite de utilização, as sessões ativas e um temporizador de foco.",
      "My day": "O meu dia",
      "Claude live": "Claude ao vivo",
      "Team board": "Quadro da equipa",
      "Everything Claude on one page: your day, live chats, the team board and the usage limit.": "Tudo do Claude numa página: o seu dia, conversas em curso, o quadro da equipa e o limite de utilização.",
      "Today in one flow: calendar events, Claude's scheduled tasks, the song playing, the month and the weather.": "O dia num só fluxo: eventos do calendário, tarefas agendadas do Claude, a música a tocar, o mês e o tempo.",
      "What Claude is doing right now, your latest chats, the usage limit and a focus timer.": "O que o Claude está a fazer agora, as suas últimas conversas, o limite de utilização e um temporizador de foco.",
      "The team task board: your queue, everyone's progress today and what was asked three times.": "O quadro de tarefas da equipa: a sua fila, o progresso de hoje de cada um e o que foi pedido três vezes."
    }
  },
  "pt-BR": {
    "catalog": {
      "Claude dock": "Dock do Claude",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "O Claude num relance: as próximas tarefas agendadas do app de desktop, o limite de uso, as sessões ativas e um timer de foco.",
      "My day": "Meu dia",
      "Claude live": "Claude ao vivo",
      "Team board": "Quadro da equipe",
      "Everything Claude on one page: your day, live chats, the team board and the usage limit.": "Tudo do Claude em uma página: seu dia, conversas em andamento, o quadro da equipe e o limite de uso.",
      "Today in one flow: calendar events, Claude's scheduled tasks, the song playing, the month and the weather.": "O dia em um só fluxo: eventos da agenda, tarefas agendadas do Claude, a música tocando, o mês e o clima.",
      "What Claude is doing right now, your latest chats, the usage limit and a focus timer.": "O que o Claude está fazendo agora, suas últimas conversas, o limite de uso e um timer de foco.",
      "The team task board: your queue, everyone's progress today and what was asked three times.": "O quadro de tarefas da equipe: sua fila, o progresso de hoje de cada um e o que foi pedido três vezes."
    }
  },
  "ro": {
    "catalog": {
      "Claude dock": "Dock Claude",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "Claude dintr-o privire: următoarele sarcini programate ale aplicației desktop, limita de utilizare, sesiunile active și un cronometru de concentrare.",
      "My day": "Ziua mea",
      "Claude live": "Claude live",
      "Team board": "Panoul echipei",
      "Everything Claude on one page: your day, live chats, the team board and the usage limit.": "Tot ce ține de Claude pe o pagină: ziua ta, conversațiile în curs, panoul echipei și limita de utilizare.",
      "Today in one flow: calendar events, Claude's scheduled tasks, the song playing, the month and the weather.": "Ziua într-un singur flux: evenimentele din calendar, sarcinile programate ale lui Claude, melodia care cântă, luna și vremea.",
      "What Claude is doing right now, your latest chats, the usage limit and a focus timer.": "Ce face Claude chiar acum, ultimele tale conversații, limita de utilizare și un cronometru de concentrare.",
      "The team task board: your queue, everyone's progress today and what was asked three times.": "Panoul de sarcini al echipei: lista ta, progresul de azi al fiecăruia și ce s-a cerut de trei ori."
    }
  },
  "nl": {
    "catalog": {
      "Claude dock": "Claude-dock",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "Claude in één oogopslag: de volgende geplande taken van de desktop-app, de gebruikslimiet, actieve sessies en een focustimer.",
      "My day": "Mijn dag",
      "Claude live": "Claude live",
      "Team board": "Teambord",
      "Everything Claude on one page: your day, live chats, the team board and the usage limit.": "Alles van Claude op één pagina: je dag, lopende chats, het teambord en de gebruikslimiet.",
      "Today in one flow: calendar events, Claude's scheduled tasks, the song playing, the month and the weather.": "De dag in één stroom: agenda-afspraken, geplande taken van Claude, het nummer dat speelt, de maand en het weer.",
      "What Claude is doing right now, your latest chats, the usage limit and a focus timer.": "Wat Claude nu doet, je laatste chats, de gebruikslimiet en een focustimer.",
      "The team task board: your queue, everyone's progress today and what was asked three times.": "Het takenbord van het team: jouw lijst, ieders voortgang van vandaag en wat drie keer is gevraagd."
    }
  },
  "pl": {
    "catalog": {
      "Claude dock": "Dok Claude",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "Claude w skrócie: najbliższe zaplanowane zadania aplikacji desktopowej, limit użycia, aktywne sesje i minutnik skupienia.",
      "My day": "Mój dzień",
      "Claude live": "Claude na żywo",
      "Team board": "Tablica zespołu",
      "Everything Claude on one page: your day, live chats, the team board and the usage limit.": "Wszystko o Claude na jednej stronie: twój dzień, trwające czaty, tablica zespołu i limit użycia.",
      "Today in one flow: calendar events, Claude's scheduled tasks, the song playing, the month and the weather.": "Dzień w jednym ciągu: wydarzenia z kalendarza, zaplanowane zadania Claude, grający utwór, miesiąc i pogoda.",
      "What Claude is doing right now, your latest chats, the usage limit and a focus timer.": "Co Claude robi w tej chwili, twoje ostatnie czaty, limit użycia i minutnik skupienia.",
      "The team task board: your queue, everyone's progress today and what was asked three times.": "Tablica zadań zespołu: twoja kolejka, dzisiejsze postępy wszystkich i to, o co proszono trzy razy."
    }
  },
  "ru": {
    "catalog": {
      "Claude dock": "Док Claude",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "Claude с одного взгляда: ближайшие запланированные задачи настольного приложения, лимит использования, активные сеансы и таймер фокуса.",
      "My day": "Мой день",
      "Claude live": "Claude сейчас",
      "Team board": "Доска команды",
      "Everything Claude on one page: your day, live chats, the team board and the usage limit.": "Всё о Claude на одной странице: ваш день, текущие чаты, доска команды и лимит использования.",
      "Today in one flow: calendar events, Claude's scheduled tasks, the song playing, the month and the weather.": "День одним потоком: события календаря, запланированные задачи Claude, играющая песня, месяц и погода.",
      "What Claude is doing right now, your latest chats, the usage limit and a focus timer.": "Что Claude делает прямо сейчас, ваши последние чаты, лимит использования и таймер фокуса.",
      "The team task board: your queue, everyone's progress today and what was asked three times.": "Доска задач команды: ваша очередь, сегодняшний прогресс каждого и то, о чём просили трижды."
    }
  },
  "el": {
    "catalog": {
      "Claude dock": "Dock του Claude",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "Το Claude με μια ματιά: οι επόμενες προγραμματισμένες εργασίες της εφαρμογής υπολογιστή, το όριο χρήσης, οι ενεργές συνεδρίες και ένα χρονόμετρο συγκέντρωσης.",
      "My day": "Η μέρα μου",
      "Claude live": "Claude ζωντανά",
      "Team board": "Πίνακας ομάδας",
      "Everything Claude on one page: your day, live chats, the team board and the usage limit.": "Όλα για το Claude σε μία σελίδα: η μέρα σας, οι τρέχουσες συνομιλίες, ο πίνακας της ομάδας και το όριο χρήσης.",
      "Today in one flow: calendar events, Claude's scheduled tasks, the song playing, the month and the weather.": "Η μέρα σε μία ροή: συμβάντα ημερολογίου, προγραμματισμένες εργασίες του Claude, το τραγούδι που παίζει, ο μήνας και ο καιρός.",
      "What Claude is doing right now, your latest chats, the usage limit and a focus timer.": "Τι κάνει το Claude αυτή τη στιγμή, οι τελευταίες συνομιλίες σας, το όριο χρήσης και ένα χρονόμετρο συγκέντρωσης.",
      "The team task board: your queue, everyone's progress today and what was asked three times.": "Ο πίνακας εργασιών της ομάδας: η λίστα σας, η σημερινή πρόοδος όλων και ό,τι ζητήθηκε τρεις φορές."
    }
  },
  "vi": {
    "catalog": {
      "Claude dock": "Bảng Claude",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "Claude trong nháy mắt: các tác vụ đã lên lịch tiếp theo của ứng dụng máy tính, giới hạn sử dụng, các phiên đang chạy và bộ hẹn giờ tập trung.",
      "My day": "Ngày của tôi",
      "Claude live": "Claude trực tiếp",
      "Team board": "Bảng nhóm",
      "Everything Claude on one page: your day, live chats, the team board and the usage limit.": "Mọi thứ về Claude trên một trang: ngày của bạn, các cuộc trò chuyện đang chạy, bảng nhóm và giới hạn sử dụng.",
      "Today in one flow: calendar events, Claude's scheduled tasks, the song playing, the month and the weather.": "Cả ngày trong một dòng: sự kiện lịch, tác vụ đã lên lịch của Claude, bài hát đang phát, tháng và thời tiết.",
      "What Claude is doing right now, your latest chats, the usage limit and a focus timer.": "Claude đang làm gì ngay lúc này, các cuộc trò chuyện gần nhất, giới hạn sử dụng và đồng hồ tập trung.",
      "The team task board: your queue, everyone's progress today and what was asked three times.": "Bảng công việc của nhóm: hàng đợi của bạn, tiến độ hôm nay của mọi người và những việc đã được nhắc ba lần."
    }
  },
  "zh": {
    "catalog": {
      "Claude dock": "Claude 面板",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "一眼看清 Claude：桌面应用接下来的计划任务、用量限制、正在进行的会话和专注计时器。",
      "My day": "我的一天",
      "Claude live": "Claude 实时",
      "Team board": "团队看板",
      "Everything Claude on one page: your day, live chats, the team board and the usage limit.": "Claude 的一切尽在一页：你的一天、进行中的对话、团队看板和用量限制。",
      "Today in one flow: calendar events, Claude's scheduled tasks, the song playing, the month and the weather.": "一天尽在一条时间线：日历事件、Claude 的定时任务、正在播放的歌曲、月历和天气。",
      "What Claude is doing right now, your latest chats, the usage limit and a focus timer.": "Claude 此刻在做什么、你最近的对话、用量限制和专注计时器。",
      "The team task board: your queue, everyone's progress today and what was asked three times.": "团队任务看板：你的待办、每个人今天的进度，以及被催了三次的事项。"
    }
  },
  "ja": {
    "catalog": {
      "Claude dock": "Claude ドック",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "Claude をひと目で：デスクトップアプリの次の予定タスク、使用量の上限、実行中のセッション、集中タイマー。",
      "My day": "今日の予定",
      "Claude live": "Claude ライブ",
      "Team board": "チームボード",
      "Everything Claude on one page: your day, live chats, the team board and the usage limit.": "Claude のすべてを1ページに：今日の予定、進行中のチャット、チームボード、利用上限。",
      "Today in one flow: calendar events, Claude's scheduled tasks, the song playing, the month and the weather.": "今日をひとつの流れで：カレンダーの予定、Claude のスケジュールタスク、再生中の曲、月のカレンダー、天気。",
      "What Claude is doing right now, your latest chats, the usage limit and a focus timer.": "Claude が今していること、最近のチャット、利用上限、集中タイマー。",
      "The team task board: your queue, everyone's progress today and what was asked three times.": "チームのタスクボード：あなたのキュー、全員の今日の進み具合、3回頼まれたこと。"
    }
  },
  "ko": {
    "catalog": {
      "Claude dock": "Claude 독",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "Claude를 한눈에: 데스크톱 앱의 다음 예약 작업, 사용 한도, 진행 중인 세션, 집중 타이머.",
      "My day": "나의 하루",
      "Claude live": "Claude 라이브",
      "Team board": "팀 보드",
      "Everything Claude on one page: your day, live chats, the team board and the usage limit.": "Claude의 모든 것을 한 페이지에: 하루 일정, 진행 중인 채팅, 팀 보드, 사용 한도.",
      "Today in one flow: calendar events, Claude's scheduled tasks, the song playing, the month and the weather.": "하루를 하나의 흐름으로: 캘린더 일정, Claude 예약 작업, 재생 중인 노래, 월간 달력, 날씨.",
      "What Claude is doing right now, your latest chats, the usage limit and a focus timer.": "Claude가 지금 하고 있는 일, 최근 채팅, 사용 한도, 집중 타이머.",
      "The team task board: your queue, everyone's progress today and what was asked three times.": "팀 작업 보드: 내 대기열, 오늘 모두의 진행 상황, 세 번 요청된 일."
    }
  },
  "id": {
    "catalog": {
      "Claude dock": "Dok Claude",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "Claude sekilas: tugas terjadwal berikutnya dari aplikasi desktop, batas penggunaan, sesi aktif, dan penghitung waktu fokus.",
      "My day": "Hariku",
      "Claude live": "Claude langsung",
      "Team board": "Papan tim",
      "Everything Claude on one page: your day, live chats, the team board and the usage limit.": "Semua tentang Claude dalam satu halaman: harimu, obrolan yang berjalan, papan tim, dan batas penggunaan.",
      "Today in one flow: calendar events, Claude's scheduled tasks, the song playing, the month and the weather.": "Hari ini dalam satu alur: acara kalender, tugas terjadwal Claude, lagu yang diputar, bulan ini, dan cuaca.",
      "What Claude is doing right now, your latest chats, the usage limit and a focus timer.": "Apa yang sedang dikerjakan Claude, obrolan terbarumu, batas penggunaan, dan timer fokus.",
      "The team task board: your queue, everyone's progress today and what was asked three times.": "Papan tugas tim: antreanmu, kemajuan semua orang hari ini, dan yang sudah diminta tiga kali."
    }
  },
  "th": {
    "catalog": {
      "Claude dock": "แท่น Claude",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "ดู Claude ได้ในแวบเดียว: งานที่ตั้งเวลาไว้ถัดไปของแอปเดสก์ท็อป ขีดจำกัดการใช้งาน เซสชันที่กำลังทำงาน และตัวจับเวลาโฟกัส",
      "My day": "วันของฉัน",
      "Claude live": "Claude สด",
      "Team board": "บอร์ดทีม",
      "Everything Claude on one page: your day, live chats, the team board and the usage limit.": "ทุกอย่างของ Claude ในหน้าเดียว: วันของคุณ แชทที่กำลังทำงาน บอร์ดทีม และขีดจำกัดการใช้งาน",
      "Today in one flow: calendar events, Claude's scheduled tasks, the song playing, the month and the weather.": "วันนี้ในสายเดียว: กิจกรรมในปฏิทิน งานตามกำหนดของ Claude เพลงที่กำลังเล่น เดือน และสภาพอากาศ",
      "What Claude is doing right now, your latest chats, the usage limit and a focus timer.": "สิ่งที่ Claude กำลังทำตอนนี้ แชทล่าสุดของคุณ ขีดจำกัดการใช้งาน และตัวจับเวลาโฟกัส",
      "The team task board: your queue, everyone's progress today and what was asked three times.": "บอร์ดงานของทีม: คิวของคุณ ความคืบหน้าวันนี้ของทุกคน และสิ่งที่ถูกขอถึงสามครั้ง"
    }
  },
  "uk": {
    "catalog": {
      "Claude dock": "Док Claude",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "Claude з одного погляду: найближчі заплановані завдання застосунку для комп’ютера, ліміт використання, активні сеанси й таймер зосередження.",
      "My day": "Мій день",
      "Claude live": "Claude наживо",
      "Team board": "Дошка команди",
      "Everything Claude on one page: your day, live chats, the team board and the usage limit.": "Усе про Claude на одній сторінці: ваш день, поточні чати, дошка команди та ліміт використання.",
      "Today in one flow: calendar events, Claude's scheduled tasks, the song playing, the month and the weather.": "День одним потоком: події календаря, заплановані завдання Claude, пісня, що грає, місяць і погода.",
      "What Claude is doing right now, your latest chats, the usage limit and a focus timer.": "Що Claude робить просто зараз, ваші останні чати, ліміт використання та таймер фокусу.",
      "The team task board: your queue, everyone's progress today and what was asked three times.": "Дошка завдань команди: ваша черга, сьогоднішній поступ кожного і те, про що просили тричі."
    }
  },
  "hi": {
    "catalog": {
      "Claude dock": "Claude डॉक",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "Claude एक नज़र में: डेस्कटॉप ऐप के अगले शेड्यूल किए गए काम, उपयोग सीमा, चल रहे सत्र और फ़ोकस टाइमर।",
      "My day": "मेरा दिन",
      "Claude live": "Claude लाइव",
      "Team board": "टीम बोर्ड",
      "Everything Claude on one page: your day, live chats, the team board and the usage limit.": "Claude की हर चीज़ एक पेज पर: आपका दिन, चल रही चैट, टीम बोर्ड और उपयोग सीमा।",
      "Today in one flow: calendar events, Claude's scheduled tasks, the song playing, the month and the weather.": "आज का दिन एक ही धारा में: कैलेंडर इवेंट, Claude के शेड्यूल किए गए काम, चल रहा गाना, महीना और मौसम।",
      "What Claude is doing right now, your latest chats, the usage limit and a focus timer.": "Claude अभी क्या कर रहा है, आपकी हाल की चैट, उपयोग सीमा और एक फ़ोकस टाइमर।",
      "The team task board: your queue, everyone's progress today and what was asked three times.": "टीम का टास्क बोर्ड: आपकी कतार, आज सबकी प्रगति और जो तीन बार मांगा गया।"
    }
  },
  "cs": {
    "catalog": {
      "Claude dock": "Dok Claude",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "Claude na první pohled: další naplánované úlohy desktopové aplikace, limit využití, běžící relace a časovač soustředění.",
      "My day": "Můj den",
      "Claude live": "Claude živě",
      "Team board": "Týmová nástěnka",
      "Everything Claude on one page: your day, live chats, the team board and the usage limit.": "Vše o Claude na jedné stránce: váš den, probíhající chaty, týmová nástěnka a limit využití.",
      "Today in one flow: calendar events, Claude's scheduled tasks, the song playing, the month and the weather.": "Den v jednom proudu: události z kalendáře, naplánované úlohy Claude, hrající skladba, měsíc a počasí.",
      "What Claude is doing right now, your latest chats, the usage limit and a focus timer.": "Co Claude právě dělá, vaše poslední chaty, limit využití a časovač soustředění.",
      "The team task board: your queue, everyone's progress today and what was asked three times.": "Týmová nástěnka úkolů: vaše fronta, dnešní pokrok všech a co bylo žádáno třikrát."
    }
  },
  "ar": {
    "catalog": {
      "Claude dock": "منصة Claude",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "Claude بنظرة واحدة: المهام المجدولة التالية في تطبيق سطح المكتب، وحد الاستخدام، والجلسات الجارية، ومؤقّت التركيز.",
      "My day": "يومي",
      "Claude live": "Claude مباشرة",
      "Team board": "لوحة الفريق",
      "Everything Claude on one page: your day, live chats, the team board and the usage limit.": "كل ما يخص Claude في صفحة واحدة: يومك، والمحادثات الجارية، ولوحة الفريق، وحد الاستخدام.",
      "Today in one flow: calendar events, Claude's scheduled tasks, the song playing, the month and the weather.": "اليوم في تدفق واحد: أحداث التقويم، ومهام Claude المجدولة، والأغنية قيد التشغيل، والشهر، والطقس.",
      "What Claude is doing right now, your latest chats, the usage limit and a focus timer.": "ما يفعله Claude الآن، وآخر محادثاتك، وحد الاستخدام، ومؤقت للتركيز.",
      "The team task board: your queue, everyone's progress today and what was asked three times.": "لوحة مهام الفريق: قائمتك، وتقدم الجميع اليوم، وما طُلب ثلاث مرات."
    }
  },
  "zh-Hant": {
    "catalog": {
      "Claude dock": "Claude 面板",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "一眼看清 Claude：桌面 App 接下來的排程工作、用量上限、進行中的工作階段和專注計時器。",
      "My day": "我的一天",
      "Claude live": "Claude 即時",
      "Team board": "團隊看板",
      "Everything Claude on one page: your day, live chats, the team board and the usage limit.": "Claude 的一切盡在一頁：你的一天、進行中的對話、團隊看板和用量限制。",
      "Today in one flow: calendar events, Claude's scheduled tasks, the song playing, the month and the weather.": "一天盡在一條時間線：行事曆活動、Claude 的排程任務、正在播放的歌曲、月曆和天氣。",
      "What Claude is doing right now, your latest chats, the usage limit and a focus timer.": "Claude 此刻在做什麼、你最近的對話、用量限制和專注計時器。",
      "The team task board: your queue, everyone's progress today and what was asked three times.": "團隊任務看板：你的待辦、每個人今天的進度，以及被催了三次的事項。"
    }
  }
}));
