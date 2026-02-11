
import { Scenario, GrammarRule, GrammarPoint } from './types';

export const GRAMMAR_ARCHIVE: GrammarPoint[] = [
  {
    title: "PRESENT PERFECT",
    syntax: "HAVE / HAS + Verb (ed/V3)",
    useCase: "Acțiuni începute în trecut care continuă acum sau au efecte vizibile.",
    keywords: ["Since", "For", "Already", "Just", "Yet", "Ever", "Never"],
    example: "I have lived here for 10 years.",
    commonError: "Folosirea Past Simple când există 'since' sau 'for'."
  },
  {
    title: "PRESENT PERFECT CONTINUOUS",
    syntax: "HAVE/HAS + BEEN + Verb-ING",
    useCase: "Accentuează durata unei acțiuni care a început în trecut și continuă.",
    keywords: ["How long", "Since", "For", "Lately"],
    example: "I have been waiting for two hours!",
    commonError: "I have been wait (lipsa -ING)."
  },
  {
    title: "PAST CONTINUOUS",
    syntax: "WAS / WERE + Verb-ING",
    useCase: "Acțiuni în desfășurare la un moment specific din trecut.",
    keywords: ["While", "When", "At that moment", "At 5 PM yesterday"],
    example: "I was playing when she called.",
    commonError: "I was play (lipsa -ING) sau I was played."
  },
  {
    title: "PAST PERFECT",
    syntax: "HAD + Verb (ed/V3)",
    useCase: "O acțiune terminată înaintea altei acțiuni din trecut.",
    keywords: ["Before", "By the time", "Already", "Never... before"],
    example: "I had already eaten when he arrived.",
    commonError: "Folosirea Past Simple în loc de Past Perfect pentru prima acțiune."
  },
  {
    title: "FUTURE PERFECT",
    syntax: "WILL HAVE + Verb (ed/V3)",
    useCase: "O acțiune care va fi terminată până la un moment viitor.",
    keywords: ["By the end of", "By next year", "By then"],
    example: "I will have finished my exam by 5 PM.",
    commonError: "I will finish (Future Simple) în loc de Perfect."
  }
];

export const TEMPLATES: Record<string, string[]> = {
  past_continuous_formation: [
    "\"I was play\" 🤡 Was + verb-ING. Mereu. I was PLAYING.",
    "\"I was talk\" 💀 Ai uitat de -ING. Was TALKING.",
  ],
  present_perfect_missing: [
    "\"I work since 2020\" 🤡 'Since' = Present Perfect. 'I HAVE BEEN WORKING since 2020'.",
    "\"I live here since\" 💀 'Since' cere Present Perfect. 'I HAVE LIVED here since...'.",
  ],
  past_simple_negative: [
    "\"I didn't saw\" 📉 Didn't + forma de BAZĂ. Didn't SEE.",
    "\"I didn't went\" 🤡 Didn't + GO. Nu didn't WENT.",
  ],
  future_perfect_error: [
    "\"I will finish by then\" 💀 Pentru deadline-uri în viitor folosim Future Perfect: 'I will HAVE FINISHED'.",
  ],
  past_perfect_missing: [
    "\"I never saw that before I went there\" 📉 Două acțiuni în trecut? Prima e Past Perfect: 'I HAD never SEEN'.",
  ],
  general: [
    "Ngl, a fost rough. Dar măcar ai încercat. Practice makes perfect tho 💪",
    "Cringe level: high. Dar fiecare sesiune te face mai bun. No cap.",
  ]
};

export const SCENARIOS: Scenario[] = [
  // LEVEL 1 - BASIC
  {
    id: 'mama',
    level: 1,
    title: 'MAMA (Interogatoriul)',
    context: 'Ai întârziat acasă. Mama te așteaptă în bucătărie.',
    story: 'Ai fost la colegul tău, Alin, imediat după școală. Ați mâncat pizza și v-ați jucat jocuri video. Tatăl lui Alin te-a adus acasă cu mașina la ora 3 AM. Nu ai răspuns la telefon pentru că l-ai uitat acasă dimineață.',
    tone: 'Sarcastic, sever, autoritar.',
    npcName: 'Mama',
    questions: [
      { id: 1, text: "Where were you until 3 AM?", expectedTense: "Past Simple", hint: "Am fost la Alin acasă." },
      { id: 2, text: "What were you doing at Alin's house all this time?", expectedTense: "Past Continuous", hint: "Mă jucam jocuri video cu el." },
      { id: 3, text: "Have you eaten anything at least?", expectedTense: "Present Perfect", hint: "Am mâncat pizza deja." },
      { id: 4, text: "How did you get home so late?", expectedTense: "Past Simple", hint: "Tatăl lui Alin m-a adus cu mașina." },
      { id: 5, text: "Why didn't you answer my calls?", expectedTense: "Past Simple", hint: "Mi-am uitat telefonul acasă dimineață." }
    ]
  },
  {
    id: 'gamer',
    level: 1,
    title: 'GAMERUL (Team Leader)',
    context: 'Echipa a pierdut runda decisivă din cauza ta.',
    story: 'Ai jucat slab pentru că ai avut "lag" (internet prost). Fratele tău descărca un film în timp ce tu jucai. Ai încercat să dai "Heal" echipei, dar nu a mers butonul. Promiți că îți iei cablu de net mâine.',
    tone: 'Frustrat, slang de gamer, "bro", "noob".',
    npcName: 'ToxicLeader69',
    questions: [
      { id: 1, text: "Bro, why did you play like a total bot this round?", expectedTense: "Past Simple", hint: "Am avut lag foarte mare." },
      { id: 2, text: "What was happening with your connection?", expectedTense: "Past Continuous", hint: "Fratele meu descărca un film atunci." },
      { id: 3, text: "Why didn't you heal us when we pushed B?", expectedTense: "Past Simple", hint: "Butonul meu de heal nu a funcționat." },
      { id: 4, text: "What are you doing to fix this lag right now?", expectedTense: "Present Continuous", hint: "Verific setările routerului acum." },
      { id: 5, text: "Will you buy a proper internet cable soon?", expectedTense: "Future", hint: "Voi cumpăra un cablu nou mâine." }
    ]
  },
  {
    id: 'vames',
    level: 1,
    title: 'VAMEȘUL (Passport Control)',
    context: 'Ești la controlul pașapoartelor în Londra.',
    story: 'Mergi la Londra în vacanță pentru 5 zile. Vei sta la Hotel Royal. Părinții tăi sunt deja trecuți de control și te așteaptă la bagaje. Nu ai nimic de declarat, doar haine și un laptop.',
    tone: 'Rece, formal, intimidant.',
    npcName: 'Officer Miller',
    questions: [
      { id: 1, text: "What is the purpose of your visit to the UK?", expectedTense: "Present Simple", hint: "Sunt aici în vacanță." },
      { id: 2, text: "How long are you staying here?", expectedTense: "Present Continuous", hint: "Stau aici timp de cinci zile." },
      { id: 3, text: "Where will you be staying during your visit?", expectedTense: "Future / Present Continuous", hint: "Voi sta la Hotel Royal." },
      { id: 4, text: "Who are you traveling with?", expectedTense: "Present Continuous", hint: "Călătoresc cu părinții mei." },
      { id: 5, text: "What are you carrying in your luggage?", expectedTense: "Present Continuous", hint: "Am doar haine și un laptop." }
    ]
  },
  {
    id: 'varul',
    level: 1,
    title: 'VĂRUL (Chat pe Insta)',
    context: 'Vărul din UK vrea să știe ce mai e nou.',
    story: 'Ți-ai luat un câine nou, îl cheamă Max și e Golden Retriever. La școală e greu, mai ales la matematică. Vrei să vii la el în vizită la vară, dar depinde de notele tale finale.',
    tone: 'Prietenos, informal.',
    npcName: 'Cousin Jack',
    questions: [
      { id: 1, text: "I heard you got a new pet! What's it like?", expectedTense: "Present Simple", hint: "Este un Golden Retriever foarte prietenos." },
      { id: 2, text: "How is school going lately?", expectedTense: "Present Continuous", hint: "Merge destul de greu în ultima vreme." },
      { id: 3, text: "Which subject is the hardest for you right now?", expectedTense: "Present Simple", hint: "Matematica este cea mai grea acum." },
      { id: 4, text: "Have you thought about visiting us this summer?", expectedTense: "Present Perfect", hint: "M-am gândit mult la asta recent." },
      { id: 5, text: "What will happen if your grades are bad?", expectedTense: "Future / First Conditional", hint: "Voi rămâne acasă toată vara." }
    ]
  },

  // LEVEL 2 - BONUS (DEEP WEB)
  {
    id: 'inspector',
    level: 2,
    title: 'CONTROLORUL (STB/RATB)',
    context: 'Ai urcat în autobuz și nu ai bilet. Controlorul te-a blocat.',
    story: 'Te-ai grăbit să prinzi autobuzul 331 și nu ai apucat să validezi. Cardul tău e în rucsac, dar nu are credit. Spui că mergi doar două stații până la spital.',
    tone: 'Sever, neînduplecat, birocratic.',
    npcName: 'Inspector Popescu',
    questions: [
      { id: 1, text: "When exactly did you get on this bus?", expectedTense: "Past Simple", hint: "Am urcat acum două minute la Piața Romană." },
      { id: 2, text: "What have you done with your ticket?", expectedTense: "Present Perfect", hint: "Mi-am pierdut biletul în îmbulzeală." },
      { id: 3, text: "Why are you always doing this without paying?", expectedTense: "Present Simple (Habit)", hint: "Eu plătesc de obicei, dar azi m-am grăbit." }
    ]
  },
  {
    id: 'director',
    level: 2,
    title: 'DIRECTORUL ADJUNCT',
    context: 'Te-a prins cu telefonul sub bancă la ora de matematică.',
    story: 'Trimiteai mesaje pe grupul clasei despre testul de mâine. Directorul a intrat brusc în clasă. Telefonul tău încă vibrează în buzunar. Te așteaptă în biroul lui după oră.',
    tone: 'Autoritar, dezamăgit, rece.',
    npcName: 'Director Ionescu',
    questions: [
      { id: 1, text: "How many messages have you been sending during my class this month?", expectedTense: "Present Perfect Continuous", hint: "Am trimis doar câteva mesaje azi." },
      { id: 2, text: "Who were you texting when I entered the classroom?", expectedTense: "Past Continuous", hint: "Îi scriam mamei mele despre prânz." },
      { id: 3, text: "What are you going to tell your parents tonight?", expectedTense: "Future (Going to)", hint: "O să le spun adevărul despre ce s-a întâmplat." }
    ]
  },
  {
    id: 'librarian',
    level: 2,
    title: 'BIBLIOTECARA',
    context: 'Primești o notificare că ai 5 cărți pierdute de 3 luni.',
    story: 'Ai împrumutat "Harry Potter" și alte câteva romane în vacanța de vară. Le-ai uitat sub pat și acum biblioteca îți cere 200 de lei penalizare. Încerci să spui că le-ai citit, dar ai fost bolnav.',
    tone: 'Acuzator, pedant, iritat.',
    npcName: 'Dna. Georgescu',
    questions: [
      { id: 1, text: "When did you borrow 'Harry Potter and the Goblet of Fire'?", expectedTense: "Past Simple", hint: "L-am împrumutat acum trei luni." },
      { id: 2, text: "How long have you been keeping it at home?", expectedTense: "Present Perfect Continuous", hint: "Îl țin acasă de prea mult timp, îmi pare rău." },
      { id: 3, text: "What have you been reading instead of returning them?", expectedTense: "Present Perfect Continuous", hint: "Am citit manuale de engleză în tot acest timp." }
    ]
  },
  {
    id: 'security',
    level: 2,
    title: 'AGENTUL DE SECURITATE',
    context: 'Te-a prins camera lângă raftul de jocuri video. Suspect de furt.',
    story: 'Te uitai la noul FIFA, dar nu aveai bani. Ai pus jocul înapoi, dar agentul crede că l-ai băgat în haină. Te-a oprit la ieșire și te-a dus în camera de control.',
    tone: 'Agresiv, suspicios, intimidant.',
    npcName: 'Agent Scut',
    questions: [
      { id: 1, text: "What exactly were you doing next to the PlayStation games at 16:42?", expectedTense: "Past Continuous", hint: "Mă uitam doar la prețul noului joc." },
      { id: 2, text: "How many times have you been in this store this month?", expectedTense: "Present Perfect", hint: "Am fost aici de trei ori săptămâna asta." },
      { id: 3, text: "Why had you been standing there for 8 minutes before you left?", expectedTense: "Past Perfect Continuous", hint: "Așteptasem un prieten care nu a mai venit." }
    ]
  },
  {
    id: 'teacher',
    level: 2,
    title: 'PROFESOARA DE ENGLEZĂ',
    context: 'Verificarea eseurilor. Te acuză că ai copiat sau că nu știi gramatică.',
    story: 'Eseul tău despre "Viitorul Tehnologiei" e suspect de bun, dar ai greșit toate timpurile în concluzie. Te pune să explici regulile oral în fața tablei.',
    tone: 'Exigent, academic, corect.',
    npcName: 'Mrs. Higgins',
    questions: [
      { id: 1, text: "Why did you use Past Simple for a situation that still continues?", expectedTense: "Contrast Past/Present Perfect", hint: "Am făcut o greșeală, am locuit aici din 2010 (și încă locuiesc)." },
      { id: 2, text: "How long had you been learning English when you wrote that sentence?", expectedTense: "Past Perfect Continuous", hint: "Învățam engleză de 5 ani când am scris asta." },
      { id: 3, text: "What will you have finished studying by the time the exam comes?", expectedTense: "Future Perfect", hint: "Voi fi terminat de învățat toate timpurile până atunci." }
    ]
  },
  {
    id: 'youtuber',
    level: 2,
    title: 'YOUTUBERUL (Live Chat)',
    context: 'Ești pe live cu 5000 de oameni. Trebuie să răspunzi instant.',
    story: 'Streamerul tău preferat te-a ales din chat pentru un giveaway. Dacă răspunzi corect la 3 întrebări în engleză, câștigi un PC de gaming. Chat-ul explodează cu mesaje.',
    tone: 'Energetic, rapid, distractiv.',
    npcName: 'SpeedyVlogs',
    questions: [
      { id: 1, text: "How long have you been watching my channel?", expectedTense: "Present Perfect Continuous", hint: "Te urmăresc de peste doi ani!" },
      { id: 2, text: "What game were you playing when you first found my videos?", expectedTense: "Past Continuous", hint: "Mă jucam Minecraft când te-am descoperit." },
      { id: 3, text: "By the end of this year, how many of my videos will you have watched?", expectedTense: "Future Perfect", hint: "Voi fi vizionat peste o sută de videoclipuri." },
      { id: 4, text: "What had you been doing before you joined this live?", expectedTense: "Past Perfect Continuous", hint: "Îmi făceam temele înainte să intru pe live." }
    ]
  }
];

export const GRAMMAR_RULES: GrammarRule[] = [
  {
    regex: /(since.*\b(work|live|play|study|stay)\b|\b(work|live|play|study|stay)\b.*since)/i,
    message: "Present Perfect Missing",
    templateCategory: "present_perfect_missing"
  },
  {
    regex: /\b(was|were)\s+(play|go|eat|talk|do|work|stay)\b(?!ing)/i,
    message: "Past Continuous Formation Error",
    templateCategory: "past_continuous_formation"
  },
  {
    regex: /\bwill\s+(have)\s+\b(go|see|eat|do)\b/i,
    message: "Future Perfect V3 Missing",
    templateCategory: "future_perfect_error"
  },
  {
    regex: /\bhad\s+been\s+\b(work|play|study|wait|watch)\b(?!ing)/i,
    message: "Perfect Continuous -ING Missing",
    templateCategory: "past_perfect_missing"
  },
  {
    regex: /\bI\s+am\s+agree\b/i,
    message: "I am agree (The Classic)",
    templateCategory: "present_simple_am_verb"
  },
  {
    regex: /\bdid\s+n['t]*\s+(saw|went|ate|played|spoke|told|did)\b/i,
    message: "Double Past (Didn't + Past)",
    templateCategory: "past_simple_negative"
  }
];
