import type { SupportedLanguage } from '../i18n'
import { BASE_URL } from './seoConstants.ts'

interface PageMeta {
  title: string
  description: string
}

const pageMeta: Record<string, Record<SupportedLanguage, PageMeta>> = {
  home: {
    en: {
      title: 'augo — The Intelligent Coaching Platform for Endurance Sports',
      description:
        'augo combines coach-athlete communication, workout data and session feedback into one place. The AI-powered platform that empowers endurance coaches.',
    },
    de: {
      title: 'augo — Die intelligente Coaching-Plattform für Ausdauersport',
      description:
        'augo vereint Coach-Athleten-Kommunikation, Trainingsdaten und Session-Feedback an einem Ort. Die KI-gestützte Plattform, die Ausdauer-Coaches stärkt.',
    },
    pt: {
      title: 'augo — A Plataforma Inteligente de Coaching para Esportes de Endurance',
      description:
        'augo combina comunicação coach-atleta, dados de treino e feedback de sessão em um só lugar. A plataforma com IA que fortalece coaches de endurance.',
    },
  },
  download: {
    en: {
      title: 'Download augo — Coach on Web and Mobile',
      description:
        'Get augo on web or mobile. Coaches create an account on whichever platform they prefer; athletes download the app to work with their coach.',
    },
    de: {
      title: 'augo herunterladen — Coaching auf Web und Mobile',
      description:
        'Hol dir augo für Web oder Mobile. Coaches erstellen ihr Konto auf der Plattform ihrer Wahl; Athleten laden die App herunter, um mit ihrem Coach zu arbeiten.',
    },
    pt: {
      title: 'Baixar a augo — Coaching na Web e no Mobile',
      description:
        'Use a augo na web ou no mobile. Coaches criam sua conta na plataforma que preferirem; atletas baixam o app para treinar com seu coach.',
    },
  },
  join: {
    en: {
      title: 'Join the Waitlist — augo',
      description:
        'Join the augo waitlist for priority access and special pricing. Be first to experience the intelligent coaching platform for endurance sports.',
    },
    de: {
      title: 'Warteliste beitreten — augo',
      description:
        'Tritt der augo-Warteliste bei für Prioritätszugang und Sonderpreise. Erlebe als Erste/r die intelligente Coaching-Plattform für Ausdauersport.',
    },
    pt: {
      title: 'Entre na Lista de Espera — augo',
      description:
        'Entre na lista de espera da augo para acesso prioritário e preços especiais. Seja o primeiro a experimentar a plataforma inteligente de coaching para esportes de endurance.',
    },
  },
  find: {
    en: {
      title: 'Find a Running, Cycling or Triathlon Coach or Expert | augo',
      description:
        'Browse 60+ vetted running, cycling and triathlon coaches, plus sports physios, nutritionists and mental coaches who work only with endurance athletes. Get matched for free.',
    },
    de: {
      title: 'Coach oder Experten für Laufen, Radsport, Triathlon finden | augo',
      description:
        'Über 60 geprüfte Coaches für Laufen, Radsport und Triathlon, dazu Sportphysios, Ernährungsberater und Mentalcoaches nur für Ausdauersportler. Kostenlos matchen.',
    },
    pt: {
      title: 'Treinador ou Especialista de Corrida, Ciclismo ou Triatlo | augo',
      description:
        'Mais de 60 treinadores verificados de corrida, ciclismo e triatlo, além de fisioterapeutas, nutricionistas e coaches mentais só para atletas de endurance. Indicações grátis.',
    },
  },
  pricing: {
    en: {
      title: 'Pricing | augo — Know What Matters. Coach Better.',
      description:
        'Simple, transparent pricing for endurance coaches. Pay per athlete, start with a 14-day free trial, and get full access to augo\'s intelligent coaching platform.',
    },
    de: {
      title: 'Preise | augo — Wissen, was zählt. Besser coachen.',
      description:
        'Einfache, transparente Preise für Ausdauer-Coaches. Zahle pro Athlet, starte mit einer 14-tägigen kostenlosen Testphase und erhalte vollen Zugang zu augos intelligenter Coaching-Plattform.',
    },
    pt: {
      title: 'Preços | augo — Saiba o que importa. Treine melhor.',
      description:
        'Preços simples e transparentes para coaches de endurance. Pague por atleta, comece com 14 dias de teste grátis e tenha acesso completo à plataforma inteligente augo.',
    },
  },
  bookDemo: {
    en: {
      title: 'Book a Demo: Thirty Minutes With Our Co-Founder | augo',
      description:
        'Book thirty minutes with Bruna, augo co-founder, CEO and running coach. See augo in action, understand how it works, and ask any questions.',
    },
    de: {
      title: 'Demo buchen: Dreißig Minuten mit unserem Co-Founder | augo',
      description:
        'Buche dreißig Minuten mit Bruna, Co-Founder, CEO und Running Coach bei augo. Sieh augo in Aktion, versteh, wie es funktioniert, und stell alle deine Fragen.',
    },
    pt: {
      title: 'Agende uma Demo: Trinta minutos com nosso co-founder | augo',
      description:
        'Agende trinta minutos com Bruna, co-founder, CEO e running coach da augo. Veja a augo em ação, entenda como funciona e tire todas as suas dúvidas.',
    },
  },
  humanEdge: {
    en: {
      title: 'The Human Edge: 1 Year of Free Human Marathon Coaching | augo',
      description:
        'Applications are now closed. The Human Edge Initiative pairs one experienced marathoner with elite coach Brian Boisvert for a year of free, personalized coaching — join the waitlist for the next program.',
    },
    de: {
      title: 'The Human Edge: 1 Year of Free Human Marathon Coaching | augo',
      description:
        'Applications are now closed. The Human Edge Initiative pairs one experienced marathoner with elite coach Brian Boisvert for a year of free, personalized coaching — join the waitlist for the next program.',
    },
    pt: {
      title: 'The Human Edge: 1 Year of Free Human Marathon Coaching | augo',
      description:
        'Applications are now closed. The Human Edge Initiative pairs one experienced marathoner with elite coach Brian Boisvert for a year of free, personalized coaching — join the waitlist for the next program.',
    },
  },
  // The Ironman Nice landing pages are English-only; their de/pt entries exist
  // to satisfy the type and are never served (SEOHead runs with noAlternates).
  niceAthletes: {
    en: {
      title: 'IRONMAN 70.3 Worlds Nice 2026: Bike Course Guide — augo',
      description:
        'Nice has one of the hardest bike courses in the IM circuit. 5 things to know about the 2026 IRONMAN 70.3 Worlds bike course, from athletes who have raced it.',
    },
    de: {
      title: 'IRONMAN 70.3 Worlds Nice 2026: Bike Course Guide — augo',
      description:
        'Nice has one of the hardest bike courses in the IM circuit. 5 things to know about the 2026 IRONMAN 70.3 Worlds bike course, from athletes who have raced it.',
    },
    pt: {
      title: 'IRONMAN 70.3 Worlds Nice 2026: Bike Course Guide — augo',
      description:
        'Nice has one of the hardest bike courses in the IM circuit. 5 things to know about the 2026 IRONMAN 70.3 Worlds bike course, from athletes who have raced it.',
    },
  },
  niceCoaches: {
    en: {
      title: "IRONMAN 70.3 Worlds Nice 2026: Coach's Race Checklist — augo",
      description:
        "The elite coach's checklist for IRONMAN 70.3 Worlds Nice 2026. 10 things to check before the race, so nothing surprises your athletes on race day.",
    },
    de: {
      title: "IRONMAN 70.3 Worlds Nice 2026: Coach's Race Checklist — augo",
      description:
        "The elite coach's checklist for IRONMAN 70.3 Worlds Nice 2026. 10 things to check before the race, so nothing surprises your athletes on race day.",
    },
    pt: {
      title: "IRONMAN 70.3 Worlds Nice 2026: Coach's Race Checklist — augo",
      description:
        "The elite coach's checklist for IRONMAN 70.3 Worlds Nice 2026. 10 things to check before the race, so nothing surprises your athletes on race day.",
    },
  },
  coachCourse: {
    en: {
      title: "Free Course for Endurance Coaches: Scale Your Coaching with AI | augo",
      description:
        "A free 5-day email course for running, triathlon and endurance coaches: the 5 mistakes that cap how many athletes you can coach, and how to fix them with AI.",
    },
    de: {
      title: "Free Course for Endurance Coaches: Scale Your Coaching with AI | augo",
      description:
        "A free 5-day email course for running, triathlon and endurance coaches: the 5 mistakes that cap how many athletes you can coach, and how to fix them with AI.",
    },
    pt: {
      title: "Free Course for Endurance Coaches: Scale Your Coaching with AI | augo",
      description:
        "A free 5-day email course for running, triathlon and endurance coaches: the 5 mistakes that cap how many athletes you can coach, and how to fix them with AI.",
    },
  },
  racingTeam: {
    en: {
      title: 'augo Racing Team 2027: Sponsorship for 5 Coach and Athlete Duos | augo',
      description:
        'augo sponsors five coach and athlete duos for the March to October 2027 season: Elite tier for the coach, kit, nutrition and a filming day for the athlete, and a community for life. Applications open until December 15, 2026.',
    },
    de: {
      title: 'augo Racing Team 2027: Sponsorship for 5 Coach and Athlete Duos | augo',
      description:
        'augo sponsors five coach and athlete duos for the March to October 2027 season: Elite tier for the coach, kit, nutrition and a filming day for the athlete, and a community for life. Applications open until December 15, 2026.',
    },
    pt: {
      title: 'augo Racing Team 2027: Sponsorship for 5 Coach and Athlete Duos | augo',
      description:
        'augo sponsors five coach and athlete duos for the March to October 2027 season: Elite tier for the coach, kit, nutrition and a filming day for the athlete, and a community for life. Applications open until December 15, 2026.',
    },
  },
  manifesto: {
    en: {
      title: 'What We Stand For: The augo Community Manifesto | augo',
      description:
        'Coaching is human first. Read the augo community manifesto and add your name next to the coaches and athletes who have signed the augo Standard.',
    },
    de: {
      title: 'What We Stand For: The augo Community Manifesto | augo',
      description:
        'Coaching is human first. Read the augo community manifesto and add your name next to the coaches and athletes who have signed the augo Standard.',
    },
    pt: {
      title: 'What We Stand For: The augo Community Manifesto | augo',
      description:
        'Coaching is human first. Read the augo community manifesto and add your name next to the coaches and athletes who have signed the augo Standard.',
    },
  },
  contact: {
    en: {
      title: 'Contact augo | Questions, feedback, ideas',
      description:
        'Get in touch with the augo team. Questions about the platform, feedback, or just want to connect — send us a message and we will come back to you.',
    },
    de: {
      title: 'augo kontaktieren | Fragen, Feedback, Ideen',
      description:
        'Nimm Kontakt zum augo-Team auf. Fragen zur Plattform, Feedback oder einfach nur Hallo sagen — schreib uns und wir melden uns zurück.',
    },
    pt: {
      title: 'Fale com a augo | Dúvidas, feedback, ideias',
      description:
        'Entre em contato com o time da augo. Dúvidas sobre a plataforma, feedback ou só para trocar uma ideia — mande uma mensagem que a gente responde.',
    },
  },
  mcp: {
    en: {
      title: 'Connect augo to Claude, ChatGPT & Gemini | augo MCP Setup',
      description:
        "Step-by-step setup: add augo's MCP server to Claude, ChatGPT or Gemini and ask about your athletes' volume, intensity and feedback in plain language.",
    },
    de: {
      title: 'augo mit Claude, ChatGPT & Gemini verbinden | augo MCP-Setup',
      description:
        'Schritt für Schritt: augos MCP-Server in Claude, ChatGPT oder Gemini einrichten und Fragen zu Umfang, Intensität und Feedback deiner Athleten stellen.',
    },
    pt: {
      title: 'Conecte a augo ao Claude, ChatGPT e Gemini | Configuração MCP',
      description:
        'Guia passo a passo: conecte o servidor MCP da augo ao Claude, ao ChatGPT ou ao Gemini e pergunte sobre volume, intensidade e feedback dos seus atletas.',
    },
  },
  features: {
    en: {
      title: 'augo Features | Coaching Platform for Endurance Coaches',
      description:
        'Every augo feature: chat and workout feed, session feedback, an assistant powered by Claude, workout builder, recovery data from WHOOP and Oura, Athlete Signals and more.',
    },
    de: {
      title: 'augo Funktionen | Coaching-Plattform für Ausdauer-Coaches',
      description:
        'Alle Funktionen von augo: Chat und Trainings-Feed, Feedback zu jeder Einheit, ein Assistent mit Claude, Workout-Builder, Erholungsdaten von WHOOP und Oura, Athlete Signals und mehr.',
    },
    pt: {
      title: 'Funcionalidades da augo | Plataforma para coaches de endurance',
      description:
        'Todas as funcionalidades da augo: chat e feed de treinos, feedback de cada treino, assistente com Claude, criador de treinos, dados de recuperação do WHOOP e Oura, Athlete Signals e mais.',
    },
  },
}

export function getPageMeta(page: string, lang: SupportedLanguage): PageMeta {
  return pageMeta[page]?.[lang] ?? pageMeta[page]?.en ?? { title: 'augo', description: '' }
}

export function getCanonicalUrl(lang: SupportedLanguage, path: string): string {
  // Trailing slash matches what GitHub Pages serves with a 200; without it the
  // host 301-redirects /en → /en/, so a no-slash canonical points at a redirect.
  return `${BASE_URL}/${lang}${path === '/' ? '' : path}/`
}

export function getAlternateUrls(path: string): { lang: SupportedLanguage; url: string }[] {
  return (['en', 'de', 'pt'] as SupportedLanguage[]).map((lang) => ({
    lang,
    url: getCanonicalUrl(lang, path),
  }))
}

export { BASE_URL }
