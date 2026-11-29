import { useState, useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { trackEmailCaptureSubmitted, identifyEmailCapture, normalizePage } from '../utils/analytics'
import { subscribeToMailerLite } from '../utils/mailerlite'

/** Matches the cut Make applies before storing the note. */
const NOTE_MAX_LENGTH = 1000

/**
 * Stored with every newsletter consent as proof of what the visitor agreed to.
 * Bump it (to the date) whenever `emailCapture.newsletterLabel` changes in any language.
 */
const NEWSLETTER_CONSENT_VERSION = '2026-11-29'

const PRIVACY_POLICY_URL = 'https://webapp.augotraining.com/privacy'

interface EmailCaptureModalProps {
    isOpen: boolean
    onClose: () => void
    destinationUrl?: string
    ctaText: string
    groupId?: string
    /** Extra MailerLite custom fields to store with the subscriber (keyed by field key). */
    fields?: Record<string, string | number | null>
    onSuccess?: () => void
    /** Shows an optional free-text note box with this placeholder (sent as `note`, never to MailerLite fields). */
    notePlaceholder?: string
    /** Fixes the visitor type and hides the coach/athlete/other picker. */
    visitorType?: 'coach' | 'athlete' | 'other'
    title?: string
    subtitle?: string
    submitLabel?: string
    /** Passed through to analytics so signups from different CTAs can be told apart. */
    placement?: string
}

export default function EmailCaptureModal({
    isOpen,
    onClose,
    destinationUrl,
    ctaText,
    groupId,
    fields,
    onSuccess,
    visitorType: fixedVisitorType,
    notePlaceholder,
    title,
    subtitle,
    submitLabel,
    placement,
}: EmailCaptureModalProps) {
    const { t } = useTranslation()
    // No default subtitle: the old copy promised early-access tips that never get sent.
    // Call sites that genuinely explain what happens next pass their own.
    const resolvedSubtitle = subtitle ?? ''
    // Defaults to coach: nearly everyone reaching these CTAs is one, and it is still switchable.
    const [visitorType, setVisitorType] = useState<'coach' | 'athlete' | 'other'>(fixedVisitorType ?? 'coach')
    const [firstName, setFirstName] = useState('')
    const [email, setEmail] = useState('')
    const [note, setNote] = useState('')
    // Unticked by default: a pre-ticked box is not valid consent under GDPR.
    const [newsletterOptIn, setNewsletterOptIn] = useState(false)
    const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
    const [errorKey, setErrorKey] = useState<'nameError' | 'error'>('error')
    const inputRef = useRef<HTMLInputElement>(null)
    const firstFocusableRef = useRef<HTMLButtonElement>(null)

    function dismiss() {
        onClose()
        if (destinationUrl) {
            window.location.href = destinationUrl
        }
    }

    useEffect(() => {
        if (!isOpen) return

        const timer = setTimeout(() => inputRef.current?.focus(), 50)

        function handleKeyDown(e: KeyboardEvent) {
            if (e.key === 'Escape') {
                dismiss()
            }
        }
        document.addEventListener('keydown', handleKeyDown)
        return () => {
            clearTimeout(timer)
            document.removeEventListener('keydown', handleKeyDown)
        }
    }, [isOpen]) // eslint-disable-line react-hooks/exhaustive-deps

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()

        const name = firstName.trim()
        if (!name) {
            setErrorKey('nameError')
            setStatus('error')
            return
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        if (!emailRegex.test(email)) {
            setErrorKey('error')
            setStatus('error')
            return
        }

        setStatus('loading')

        const page = normalizePage(window.location.pathname)
        await subscribeToMailerLite({
            email,
            name,
            note: note.trim() || undefined,
            groupId,
            fields: { ...fields, visitor_type: visitorType },
            ctaText,
            newsletter: newsletterOptIn,
            consentVersion: NEWSLETTER_CONSENT_VERSION,
            page,
        })
        void identifyEmailCapture({ email, first_name: name, source: ctaText, page })
        void trackEmailCaptureSubmitted({
            email,
            cta_text: ctaText,
            visitor_type: visitorType,
            page,
            placement,
            newsletter_opt_in: newsletterOptIn,
        })

        if (onSuccess) {
            onClose()
            onSuccess()
        } else {
            dismiss()
        }
    }

    if (!isOpen) return null

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center px-5"
            style={{ backgroundColor: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(4px)' }}
            onClick={(e) => { if (e.target === e.currentTarget) dismiss() }}
        >
            <div
                className="w-full max-w-[420px] rounded-2xl p-8 flex flex-col gap-6"
                style={{ backgroundColor: '#0A0A0A', border: '1px solid #222' }}
                role="dialog"
                aria-modal="true"
                aria-labelledby="email-modal-title"
            >
                <div className="flex flex-col gap-2">
                    <h2
                        id="email-modal-title"
                        className="font-satoshi font-bold text-[22px] leading-[120%] text-white"
                    >
                        {title ?? t('emailCapture.title')}
                    </h2>
                    {/* Only the call sites that pass a subtitle get one. */}
                    {resolvedSubtitle && (
                        <p className="font-satoshi text-[15px] leading-[160%] text-[#969EA7]">
                            {resolvedSubtitle}
                        </p>
                    )}
                </div>

                <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                    {!fixedVisitorType && <div className="flex flex-col gap-2">
                        <span className="font-satoshi text-[13px] text-[#969EA7]">
                            {t('emailCapture.typeLabel')}
                        </span>
                        <div className="flex gap-2" role="group" aria-label={t('emailCapture.typeLabel')}>
                            {(['coach', 'athlete', 'other'] as const).map((type) => {
                                const selected = visitorType === type
                                return (
                                    <button
                                        key={type}
                                        type="button"
                                        aria-pressed={selected}
                                        onClick={() => { setVisitorType(type); setStatus('idle') }}
                                        disabled={status === 'loading'}
                                        className="flex-1 h-10 rounded-lg font-satoshi text-[14px] cursor-pointer transition-colors duration-150"
                                        style={{
                                            backgroundColor: selected ? 'rgba(255, 85, 20, 0.15)' : '#151515',
                                            border: selected ? '1px solid #FF5514' : '1px solid #333',
                                            color: selected ? '#FFFFFF' : '#969EA7',
                                        }}
                                    >
                                        {t(`emailCapture.type${type.charAt(0).toUpperCase()}${type.slice(1)}`)}
                                    </button>
                                )
                            })}
                        </div>
                    </div>}
                    <input
                        ref={inputRef}
                        type="text"
                        value={firstName}
                        onChange={(e) => { setFirstName(e.target.value); setStatus('idle') }}
                        placeholder={t('emailCapture.namePlaceholder')}
                        className="w-full h-12 rounded-lg px-4 font-satoshi text-[15px] text-white placeholder-[#555] outline-none focus:ring-1 focus:ring-[#FF5514]"
                        style={{ backgroundColor: '#151515', border: '1px solid #333' }}
                        disabled={status === 'loading'}
                        autoComplete="given-name"
                    />
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => { setEmail(e.target.value); setStatus('idle') }}
                        placeholder={t('emailCapture.placeholder')}
                        className="w-full h-12 rounded-lg px-4 font-satoshi text-[15px] text-white placeholder-[#555] outline-none focus:ring-1 focus:ring-[#FF5514]"
                        style={{ backgroundColor: '#151515', border: '1px solid #333' }}
                        disabled={status === 'loading'}
                        autoComplete="email"
                    />
                    {notePlaceholder && (
                        <textarea
                            value={note}
                            onChange={(e) => setNote(e.target.value)}
                            placeholder={notePlaceholder}
                            maxLength={NOTE_MAX_LENGTH}
                            rows={4}
                            className="w-full rounded-lg px-4 py-3 font-satoshi text-[15px] leading-[150%] text-white placeholder-[#555] outline-none focus:ring-1 focus:ring-[#FF5514] resize-none"
                            style={{ backgroundColor: '#151515', border: '1px solid #333' }}
                            disabled={status === 'loading'}
                        />
                    )}
                    <label className="flex items-start gap-3 py-1 cursor-pointer select-none">
                        <input
                            type="checkbox"
                            checked={newsletterOptIn}
                            onChange={(e) => setNewsletterOptIn(e.target.checked)}
                            disabled={status === 'loading'}
                            className="peer sr-only"
                        />
                        <span
                            aria-hidden="true"
                            className="mt-[2px] flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors duration-150 peer-focus-visible:ring-1 peer-focus-visible:ring-[#FF5514]"
                            style={{
                                backgroundColor: newsletterOptIn ? '#FF5514' : '#151515',
                                borderColor: newsletterOptIn ? '#FF5514' : '#333',
                            }}
                        >
                            {newsletterOptIn && (
                                <svg viewBox="0 0 12 12" className="h-3 w-3" fill="none" stroke="#FFFFFF" strokeWidth="2">
                                    <path d="M2.5 6.5l2.5 2.5 4.5-5" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            )}
                        </span>
                        <span className="font-satoshi text-[13px] leading-[150%] text-[#969EA7]">
                            {t('emailCapture.newsletterLabel')}
                        </span>
                    </label>
                    {status === 'error' && (
                        <p className="font-satoshi text-[13px] text-red-400">
                            {t(`emailCapture.${errorKey}`)}
                        </p>
                    )}
                    <button
                        ref={firstFocusableRef}
                        type="submit"
                        disabled={status === 'loading'}
                        className="btn-gradient font-mono text-[12px] font-extrabold tracking-[2px] uppercase text-white rounded-lg h-12 flex items-center justify-center hover:brightness-110 transition-all duration-200 disabled:opacity-60"
                    >
                        {status === 'loading' ? '...' : (submitLabel ?? t('emailCapture.cta'))}
                    </button>
                    <p className="font-satoshi text-[12px] leading-[150%] text-[#969EA7]">
                        {t('emailCapture.privacyNotice')}{' '}
                        <a
                            href={PRIVACY_POLICY_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-white underline underline-offset-2"
                        >
                            {t('emailCapture.privacyLink')}
                        </a>
                    </p>
                </form>

            </div>
        </div>
    )
}
