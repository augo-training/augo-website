export type Discipline = 'running' | 'cycling' | 'triathlon' | 'rowing' | 'nordic-skiing'
/** Support beyond endurance coaching. Shown in the directory's experts section. */
export type ExpertService = 'mental-coaching' | 'nutrition' | 'physiotherapy' | 'strength-conditioning'
export type CoachStatus = 'accepting' | 'waitlist' | 'full'
export type CoachGender = 'female' | 'male' | 'non-binary'
export type AthleteLevel = 'Beginner' | 'Intermediate' | 'Advanced' | 'Elite/Pro'
export type CommunicationStyle = 'always-on' | 'weekly' | 'monthly' | 'as-needed'

// Shared display labels so cards, the profile spec sheet and JSON-LD stay in sync.
export const GENDER_LABEL: Record<CoachGender, string> = {
    female: 'Female',
    male: 'Male',
    'non-binary': 'Non-binary',
}

export const DISCIPLINE_VALUES: Discipline[] = ['running', 'cycling', 'triathlon', 'rowing', 'nordic-skiing']
export const EXPERT_SERVICE_VALUES: ExpertService[] = [
    'mental-coaching',
    'nutrition',
    'physiotherapy',
    'strength-conditioning',
]

export const EXPERT_SERVICE_LABEL: Record<ExpertService, string> = {
    'mental-coaching': 'Mental coaching',
    nutrition: 'Sports nutrition',
    physiotherapy: 'Physiotherapy',
    'strength-conditioning': 'Strength & conditioning',
}

/** The person, not the service, for JSON-LD jobTitle ("Physiotherapist for
 *  Endurance Athletes"), so answer engines read them as endurance specialists. */
export const EXPERT_ROLE_LABEL: Record<ExpertService, string> = {
    'mental-coaching': 'Mental Coach',
    nutrition: 'Sports Nutritionist',
    physiotherapy: 'Physiotherapist',
    'strength-conditioning': 'Strength & Conditioning Coach',
}

export const COMMUNICATION_LABEL: Record<CommunicationStyle, string> = {
    'always-on': 'Available 24/7',
    weekly: 'Weekly check-ins',
    monthly: 'Monthly check-ins',
    'as-needed': 'As needed, a few times a week',
}

export interface CoachTestimonial {
    quote: string
    author: string
    result?: string
}

export interface CoachLocation {
    city: string
    country: string
    countryCode: string // ISO-2, used for flag rendering
    timezone: string
}

export interface CoachLanguage {
    code: string // ISO-2, e.g. 'en', 'de', 'pt'
    flag: string // emoji flag
    label: string // e.g. 'English'
}

export interface CoachMedia {
    portrait: string
    hero?: string
    heroVideo?: string
}

export interface CoachSocials {
    instagram?: string
    strava?: string
    website?: string
}

export interface Coach {
    slug: string
    name: string
    firstName: string
    tagline: string
    isFoundingCoach: boolean
    /** Paying augo Pro customer, shown in its own directory group. Founding wins when both are set. */
    isProCoach?: boolean
    status: CoachStatus
    gender?: CoachGender
    /** Endurance sports the person coaches. Empty for experts who don't coach a sport. */
    disciplines: Discipline[]
    /** Services beyond endurance coaching. A coach with both shows in both directory sections. */
    expertServices?: ExpertService[]
    specialties: string[]
    location: CoachLocation
    coachesRemote: boolean
    languages: CoachLanguage[]
    credentials: string[]
    yearsCoaching?: number
    /** Levels the coach prefers working with, ordered Beginner → Elite/Pro. */
    athleteLevels?: AthleteLevel[]
    communication?: CommunicationStyle
    offersStrength?: boolean
    /** One edited line on who this coach fits best, from their sign-up answer. */
    idealAthlete?: string
    athletesCoached?: number
    notableResults?: string[]
    bio: {
        short: string
        long: string[]
        philosophy: string
    }
    testimonials?: CoachTestimonial[]
    // Coach pricing is intentionally not modeled here: anything in this data
    // file ships to the browser and gets scraped. Keep rates off the website.
    media: CoachMedia
    socials?: CoachSocials
}
