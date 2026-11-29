import { trackEmailCaptureFailed } from './analytics'

interface SubscribeArgs {
    email: string
    /** Subscriber first name, stored in MailerLite's `name` field. */
    name?: string
    /**
     * Free text for the recipient, e.g. an athlete's note to a coach. Top level,
     * not in `fields`, so it never reaches MailerLite: only the coach-intro route
     * in Make reads it.
     */
    note?: string
    groupId?: string
    fields?: Record<string, string | number | null>
    /**
     * Used for analytics if the call fails, and sent as `source` alongside
     * `consentVersion` so the newsletter consent log records which CTA it came from.
     */
    ctaText?: string
    /** The visitor ticked the newsletter box. Sent with `consentVersion` only. */
    newsletter?: boolean
    /**
     * Version of the consent wording the visitor saw. Its presence marks a modal
     * signup: Make routes those to Resend (opted in) or Attio (not), never MailerLite.
     */
    consentVersion?: string
    /** Normalised page path, stored as where the consent was given. */
    page?: string
}

/**
 * Forward a signup to MailerLite via the Make webhook proxy. Best-effort:
 * - swallows network errors and reports them to analytics
 * - no-ops if VITE_SIGNUP_WEBHOOK_URL is not set (useful for local dev)
 *
 * The webhook is a Make custom webhook that writes the subscriber to MailerLite
 * server-side, so no MailerLite API key is ever shipped to the browser. The
 * endpoint is write-only — it can create/update a subscriber but cannot read or
 * list anyone — so it is safe to expose in client code.
 *
 * Payload contract (see the "Website signup → MailerLite" Make scenario):
 *   { email: string, name?: string, note?: string, groupId?: string, fields?: Record<string, ...>,
 *     newsletter?: boolean, consent_version?: string, page?: string, source?: string }
 *
 * The last four are sent only by the email capture modal (when `consentVersion`
 * is passed). Forms that don't pass it keep going to MailerLite as before.
 *
 * Returns true if the webhook accepted the request (2xx), false otherwise. The
 * caller usually doesn't need the result — analytics + console capture failures.
 */
export async function subscribeToMailerLite({
    email,
    name,
    note,
    groupId,
    fields,
    ctaText = 'unknown',
    newsletter,
    consentVersion,
    page,
}: SubscribeArgs): Promise<boolean> {
    const webhookUrl = import.meta.env.VITE_SIGNUP_WEBHOOK_URL
    const effectiveGroupId = groupId ?? import.meta.env.VITE_MAILERLITE_GROUP_ID
    if (!webhookUrl) return false

    const body: Record<string, unknown> = { email }
    if (name) body.name = name
    if (note) body.note = note
    if (effectiveGroupId) body.groupId = effectiveGroupId
    if (fields && Object.keys(fields).length > 0) body.fields = fields
    // Top level, never in `fields`, so none of it can reach MailerLite.
    if (consentVersion) {
        body.newsletter = newsletter === true
        body.consent_version = consentVersion
        body.source = ctaText
        if (page) body.page = page
    }

    try {
        const response = await fetch(webhookUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
            },
            body: JSON.stringify(body),
        })
        if (!response.ok) {
            const responseText = await response.text().catch(() => '')
            console.warn('[signup] non-OK response', {
                status: response.status,
                body: responseText,
                groupId: effectiveGroupId,
            })
            void trackEmailCaptureFailed({
                cta_text: ctaText,
                status: response.status,
                error: responseText.slice(0, 200),
            })
            return false
        }
        return true
    } catch (err) {
        console.warn('[signup] network error', err)
        void trackEmailCaptureFailed({
            cta_text: ctaText,
            status: 'network_error',
            error: err instanceof Error ? err.message : String(err),
        })
        return false
    }
}
