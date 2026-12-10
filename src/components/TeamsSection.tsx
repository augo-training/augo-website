import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router-dom'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import carouselImgBg from '../assets/images/carousel_img_bg.webp'
import teamsWorkspace from '../assets/images/img_section_teams_workspace.png?w=960&format=webp'
import teamsAssign from '../assets/images/img_section_teams_assign.png?w=960&format=webp'
import teamsExperts from '../assets/images/img_section_teams_experts.png?w=960&format=webp'
import teamsLibrary from '../assets/images/img_section_teams_library.png?w=960&format=webp'
import teamsSquads from '../assets/images/img_section_teams_squads.png?w=960&format=webp'
import teamsConnector from '../assets/images/img_section_teams_connector.png?w=960&format=webp'
import teamsInvoice from '../assets/images/img_section_teams_invoice.png?w=960&format=webp'

gsap.registerPlugin(ScrollTrigger)

interface PanelImage {
    src: string
    className?: string
}

/** Optional per-panel link path, index-aligned with panelImages. */
const panelLinks: (string | null)[] = [null, null, null, null, null, '/mcp', '/contact']

const backdrop: PanelImage = { src: carouselImgBg, className: 'absolute inset-0 m-auto w-auto h-[80%] rounded-2xl opacity-30' }

/**
 * Square UI renders cut out onto transparency, so the backdrop card and glow show
 * through. Width-sized below md and height-sized above it, so they stay inside
 * the well either way.
 */
const squareRender = 'absolute inset-0 m-auto w-[85%] h-auto md:w-auto md:h-[85%] z-10'

const panelImages: PanelImage[][] = [
    [
        backdrop,
        { src: teamsWorkspace, className: squareRender },
    ],
    [
        backdrop,
        { src: teamsAssign, className: squareRender },
    ],
    [
        backdrop,
        { src: teamsExperts, className: squareRender },
    ],
    [
        backdrop,
        { src: teamsLibrary, className: squareRender },
    ],
    [
        backdrop,
        { src: teamsSquads, className: squareRender },
    ],
    [
        backdrop,
        { src: teamsConnector, className: squareRender },
    ],
    [
        backdrop,
        { src: teamsInvoice, className: squareRender },
    ],
]

export default function TeamsSection() {
    const { t, i18n } = useTranslation()
    const { lang } = useParams<{ lang: string }>()
    const currentLang = lang || i18n.language || 'en'
    const panels = t('teams.panels', { returnObjects: true }) as Array<{
        headline: string
        body: string
        tagline: string
        linkLabel?: string
    }>

    const sectionRef = useRef<HTMLDivElement>(null)
    const trackRef = useRef<HTMLDivElement>(null)
    const panelRefs = useRef<(HTMLDivElement | null)[]>([])
    const headlineRefs = useRef<(HTMLHeadingElement | null)[]>([])
    const bodyRefs = useRef<(HTMLDivElement | null)[]>([])
    const imageRefs = useRef<(HTMLDivElement | null)[]>([])
    const glowRefs = useRef<(HTMLDivElement | null)[]>([])

    useEffect(() => {
        const prefersReducedMotion = window.matchMedia(
            '(prefers-reduced-motion: reduce)'
        ).matches
        if (prefersReducedMotion) return

        const isMobile = window.innerWidth < 768
        const slideDistance = isMobile ? 15 : 20

        const section = sectionRef.current
        const track = trackRef.current
        if (!section || !track) return

        const getScrollDistance = () => window.innerWidth * (panels.length - 1)

        const scrollTween = gsap.to(track, {
            x: () => -getScrollDistance(),
            ease: 'none',
            scrollTrigger: {
                trigger: section,
                start: 'top top',
                end: () => `+=${getScrollDistance()}`,
                pin: true,
                scrub: 0.5,
                invalidateOnRefresh: true,
                anticipatePin: 1,
            },
        })

        const headlines = headlineRefs.current.filter(Boolean) as HTMLElement[]
        const bodies = bodyRefs.current.filter(Boolean) as HTMLElement[]
        let panel0Observer: IntersectionObserver | undefined

        headlines.forEach((headline, i) => {
            gsap.set(headline, { opacity: 0, y: slideDistance })
            gsap.set(bodies[i], { opacity: 0 })

            if (i === 0) {
                const observer = new IntersectionObserver(
                    (entries) => {
                        entries.forEach((entry) => {
                            if (entry.isIntersecting) {
                                gsap.to(headline, {
                                    opacity: 1, y: 0, duration: 4.2,
                                    ease: 'cubic-bezier(0.16, 1, 0.3, 1)',
                                })
                                gsap.to(bodies[i], {
                                    opacity: 1, duration: 2, delay: 0.9,
                                    ease: 'cubic-bezier(0.16, 1, 0.3, 1)',
                                })
                                observer.disconnect()
                            }
                        })
                    },
                    { threshold: 0.2 }
                )
                observer.observe(headline)
                panel0Observer = observer
                return
            }

            const panelEl = panelRefs.current[i]
            if (!panelEl) return

            ScrollTrigger.create({
                trigger: panelEl,
                containerAnimation: scrollTween,
                start: 'left 80%',
                onEnter: () => {
                    gsap.to(headline, {
                        opacity: 1, y: 0, duration: 2.2,
                        ease: 'cubic-bezier(0.16, 1, 0.3, 1)',
                    })
                    gsap.to(bodies[i], {
                        opacity: 1, duration: 2, delay: 0.9,
                        ease: 'cubic-bezier(0.16, 1, 0.3, 1)',
                    })
                },
                onLeaveBack: () => {
                    gsap.set(headline, { opacity: 0, y: slideDistance })
                    gsap.set(bodies[i], { opacity: 0 })
                },
            })
        })

        const images = imageRefs.current.filter(Boolean) as HTMLElement[]
        const baseAmplitude = isMobile ? 2 : 4
        const floatTweens: gsap.core.Tween[] = []

        images.forEach((imgContainer, i) => {
            const childImages = imgContainer.querySelectorAll('img')

            if (childImages.length > 1) {
                childImages.forEach((childImg, j) => {
                    const amplitude = baseAmplitude * (1 + 0.3 * Math.sin(j * 2.1))
                    const duration = 5 + 1.5 * Math.cos(j * 1.7)
                    const delay = j * 0.5

                    floatTweens.push(
                        gsap.fromTo(childImg, { y: -amplitude }, {
                            y: amplitude, duration, ease: 'sine.inOut',
                            yoyo: true, repeat: -1, delay,
                        })
                    )
                })
            } else {
                const duration = 5 + i * 0.5
                floatTweens.push(
                    gsap.fromTo(imgContainer, { y: -baseAmplitude }, {
                        y: baseAmplitude, duration, ease: 'sine.inOut',
                        yoyo: true, repeat: -1,
                    })
                )
            }
        })

        const glows = glowRefs.current.filter(Boolean) as HTMLElement[]
        const glowTweens = glows.map((glow) =>
            gsap.fromTo(glow, { opacity: 0.5 }, {
                opacity: 1.0, duration: 1.5, ease: 'sine.inOut',
                yoyo: true, repeat: -1,
            })
        )

        return () => {
            scrollTween.scrollTrigger?.kill()
            scrollTween.kill()
            floatTweens.forEach((t) => t.kill())
            glowTweens.forEach((t) => t.kill())
            panel0Observer?.disconnect()
            ScrollTrigger.getAll().forEach((st) => {
                if (st.vars.containerAnimation === scrollTween) {
                    st.kill()
                }
            })
        }
    }, []) // eslint-disable-line react-hooks/exhaustive-deps

    return (
        <section
            ref={sectionRef}
            id="teams"
            className="relative w-full overflow-hidden"
            style={{ height: '100vh' }}
        >
            <div
                ref={trackRef}
                className="flex will-change-transform"
                style={{ width: `${panels.length * 100}vw` }}
            >
                {panels.map((panel, i) => (
                    <div
                        key={i}
                        ref={(el) => { panelRefs.current[i] = el }}
                        className="flex-shrink-0 flex items-center justify-center"
                        style={{ width: '100vw', height: '100vh' }}
                    >
                        <div className="flex flex-col lg:grid lg:grid-cols-12 gap-0 sm:gap-12 lg:gap-20 items-center w-full max-w-[1200px] mx-auto px-5 sm:px-6 md:px-8 lg:px-8 md:text-center lg:text-left overflow-y-auto max-h-[100vh] pt-[120px] pb-0 sm:py-20 lg:py-0 lg:overflow-visible lg:max-h-none">
                            <div className="flex flex-col lg:col-span-5">
                                <div className="hidden lg:flex items-center gap-2 mb-24">
                                    <span className="font-satoshi font-black italic text-[18px] leading-[100%] tracking-[4px] text-[#969EA7]">
                                        ///////
                                    </span>
                                    <span className="font-mono italic font-normal text-[18px] leading-[100%] tracking-[2px] text-[#969EA7] uppercase">
                                        {t('teams.tag')}
                                    </span>
                                </div>

                                <div className="flex flex-col gap-6 sm:gap-8">
                                    <h2
                                        ref={(el) => { headlineRefs.current[i] = el }}
                                        className="sticky top-0 z-10 bg-[#0A0A0A] pb-2 lg:static lg:bg-transparent lg:pb-0 font-satoshi font-bold text-[28px] sm:text-[32px] md:text-[36px] lg:text-[40px] leading-[130%] text-white"
                                    >
                                        {panel.headline.split('\n').map((line, j) => (
                                            <span key={j}>
                                                {line}
                                                {j < panel.headline.split('\n').length - 1 && <br />}
                                            </span>
                                        ))}
                                    </h2>

                                    <div
                                        ref={(el) => { bodyRefs.current[i] = el }}
                                        className="flex flex-col gap-4 sm:gap-6"
                                    >
                                        <p className="font-satoshi font-medium text-[15px] sm:text-[16px] md:text-[17px] lg:text-[18px] leading-[130%] text-[#969EA7]">
                                            {panel.body}
                                        </p>
                                        <p className="font-satoshi font-medium italic text-[15px] sm:text-[16px] md:text-[17px] lg:text-[18px] leading-[130%] text-[#969EA7]">
                                            {panel.tagline}
                                        </p>
                                        {panel.linkLabel && panelLinks[i] && (
                                            <a
                                                href={`/${currentLang}${panelLinks[i]}`}
                                                className="footer-link self-start font-mono text-[12px] sm:text-[13px] font-extrabold tracking-[2px] uppercase text-white/70 hover:text-white transition-colors duration-200"
                                            >
                                                {panel.linkLabel}
                                            </a>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="relative flex justify-center lg:justify-end lg:col-span-7 w-full">
                                <div
                                    ref={(el) => { glowRefs.current[i] = el }}
                                    className="absolute inset-0 pointer-events-none"
                                    style={{
                                        opacity: 0.5,
                                        background: 'radial-gradient(ellipse at center, rgba(200, 15, 37, 0.6) 0%, rgba(254, 95, 33, 0.2) 45%, transparent 75%)',
                                    }}
                                />
                                <div
                                    ref={(el) => { imageRefs.current[i] = el }}
                                    className="relative w-full max-w-[500px] lg:max-w-none"
                                >
                                    <div className='relative rounded-2xl w-full h-[45vh] md:h-[55vh] lg:h-[70vh] overflow-hidden'>
                                        {panelImages[i]?.map((img, j) => (
                                            <img
                                                key={j}
                                                src={img.src}
                                                alt=""
                                                className={`object-cover ${img.className || ''}`}
                                            />
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    )
}
