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
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer."
    }
  },
  "tr": {
    "catalog": {
      "Claude dock": "Claude paneli",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "Claude'a tek bakışta: masaüstü uygulamasının sıradaki zamanlanmış görevleri, kullanım sınırı, canlı oturumlar ve odak zamanlayıcısı."
    }
  },
  "de": {
    "catalog": {
      "Claude dock": "Claude-Dock",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "Claude auf einen Blick: die nächsten geplanten Aufgaben der Desktop-App, das Nutzungslimit, laufende Sitzungen und ein Fokus-Timer."
    }
  },
  "fr": {
    "catalog": {
      "Claude dock": "Dock Claude",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "Claude en un coup d’œil : les prochaines tâches planifiées de l’app de bureau, la limite d’utilisation, les sessions en cours et un minuteur de concentration."
    }
  },
  "es": {
    "catalog": {
      "Claude dock": "Dock de Claude",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "Claude de un vistazo: las próximas tareas programadas de la app de escritorio, el límite de uso, las sesiones activas y un temporizador de concentración."
    }
  },
  "it": {
    "catalog": {
      "Claude dock": "Dock di Claude",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "Claude a colpo d’occhio: le prossime attività pianificate dell’app desktop, il limite di utilizzo, le sessioni attive e un timer di concentrazione."
    }
  },
  "pt": {
    "catalog": {
      "Claude dock": "Dock do Claude",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "O Claude num relance: as próximas tarefas agendadas da app de computador, o limite de utilização, as sessões ativas e um temporizador de foco."
    }
  },
  "pt-BR": {
    "catalog": {
      "Claude dock": "Dock do Claude",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "O Claude num relance: as próximas tarefas agendadas do app de desktop, o limite de uso, as sessões ativas e um timer de foco."
    }
  },
  "ro": {
    "catalog": {
      "Claude dock": "Dock Claude",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "Claude dintr-o privire: următoarele sarcini programate ale aplicației desktop, limita de utilizare, sesiunile active și un cronometru de concentrare."
    }
  },
  "nl": {
    "catalog": {
      "Claude dock": "Claude-dock",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "Claude in één oogopslag: de volgende geplande taken van de desktop-app, de gebruikslimiet, actieve sessies en een focustimer."
    }
  },
  "pl": {
    "catalog": {
      "Claude dock": "Dok Claude",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "Claude w skrócie: najbliższe zaplanowane zadania aplikacji desktopowej, limit użycia, aktywne sesje i minutnik skupienia."
    }
  },
  "ru": {
    "catalog": {
      "Claude dock": "Док Claude",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "Claude с одного взгляда: ближайшие запланированные задачи настольного приложения, лимит использования, активные сеансы и таймер фокуса."
    }
  },
  "el": {
    "catalog": {
      "Claude dock": "Dock του Claude",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "Το Claude με μια ματιά: οι επόμενες προγραμματισμένες εργασίες της εφαρμογής υπολογιστή, το όριο χρήσης, οι ενεργές συνεδρίες και ένα χρονόμετρο συγκέντρωσης."
    }
  },
  "vi": {
    "catalog": {
      "Claude dock": "Bảng Claude",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "Claude trong nháy mắt: các tác vụ đã lên lịch tiếp theo của ứng dụng máy tính, giới hạn sử dụng, các phiên đang chạy và bộ hẹn giờ tập trung."
    }
  },
  "zh": {
    "catalog": {
      "Claude dock": "Claude 面板",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "一眼看清 Claude：桌面应用接下来的计划任务、用量限制、正在进行的会话和专注计时器。"
    }
  },
  "ja": {
    "catalog": {
      "Claude dock": "Claude ドック",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "Claude をひと目で：デスクトップアプリの次の予定タスク、使用量の上限、実行中のセッション、集中タイマー。"
    }
  },
  "ko": {
    "catalog": {
      "Claude dock": "Claude 독",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "Claude를 한눈에: 데스크톱 앱의 다음 예약 작업, 사용 한도, 진행 중인 세션, 집중 타이머."
    }
  },
  "id": {
    "catalog": {
      "Claude dock": "Dok Claude",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "Claude sekilas: tugas terjadwal berikutnya dari aplikasi desktop, batas penggunaan, sesi aktif, dan penghitung waktu fokus."
    }
  },
  "th": {
    "catalog": {
      "Claude dock": "แท่น Claude",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "ดู Claude ได้ในแวบเดียว: งานที่ตั้งเวลาไว้ถัดไปของแอปเดสก์ท็อป ขีดจำกัดการใช้งาน เซสชันที่กำลังทำงาน และตัวจับเวลาโฟกัส"
    }
  },
  "uk": {
    "catalog": {
      "Claude dock": "Док Claude",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "Claude з одного погляду: найближчі заплановані завдання застосунку для комп’ютера, ліміт використання, активні сеанси й таймер зосередження."
    }
  },
  "hi": {
    "catalog": {
      "Claude dock": "Claude डॉक",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "Claude एक नज़र में: डेस्कटॉप ऐप के अगले शेड्यूल किए गए काम, उपयोग सीमा, चल रहे सत्र और फ़ोकस टाइमर।"
    }
  },
  "cs": {
    "catalog": {
      "Claude dock": "Dok Claude",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "Claude na první pohled: další naplánované úlohy desktopové aplikace, limit využití, běžící relace a časovač soustředění."
    }
  },
  "ar": {
    "catalog": {
      "Claude dock": "منصة Claude",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "Claude بنظرة واحدة: المهام المجدولة التالية في تطبيق سطح المكتب، وحد الاستخدام، والجلسات الجارية، ومؤقّت التركيز."
    }
  },
  "zh-Hant": {
    "catalog": {
      "Claude dock": "Claude 面板",
      "Claude at a glance: the desktop app's next scheduled tasks, the usage limit, live sessions and a focus timer.": "一眼看清 Claude：桌面 App 接下來的排程工作、用量上限、進行中的工作階段和專注計時器。"
    }
  }
}));
