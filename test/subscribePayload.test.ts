import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('../src/utils/analytics', () => ({ trackEmailCaptureFailed: vi.fn() }))

import { subscribeToMailerLite } from '../src/utils/mailerlite'

/**
 * Make routes on the payload shape: `consent_version` marks a modal signup
 * (Resend or Attio), and only `fields.*` ever reaches MailerLite. A key landing
 * in the wrong place is dropped silently, so pin the shape here.
 */
describe('subscribeToMailerLite payload', () => {
    const fetchMock = vi.fn()

    beforeEach(() => {
        vi.stubEnv('VITE_SIGNUP_WEBHOOK_URL', 'https://hook.example/test')
        vi.stubEnv('VITE_MAILERLITE_GROUP_ID', '')
        fetchMock.mockResolvedValue(new Response('Accepted', { status: 200 }))
        vi.stubGlobal('fetch', fetchMock)
    })

    afterEach(() => {
        vi.unstubAllEnvs()
        vi.unstubAllGlobals()
        fetchMock.mockReset()
    })

    function sentBody(): Record<string, unknown> {
        return JSON.parse(fetchMock.mock.calls[0][1].body as string)
    }

    it('sends the consent keys top level, never in fields', async () => {
        await subscribeToMailerLite({
            email: 'coach@example.com',
            name: 'Ana',
            groupId: '123',
            fields: { visitor_type: 'coach' },
            ctaText: 'Learn more',
            newsletter: true,
            consentVersion: '2026-11-29',
            page: '/pricing',
        })

        expect(sentBody()).toEqual({
            email: 'coach@example.com',
            name: 'Ana',
            groupId: '123',
            fields: { visitor_type: 'coach' },
            newsletter: true,
            consent_version: '2026-11-29',
            source: 'Learn more',
            page: '/pricing',
        })
    })

    it('sends newsletter: false when the box is left unticked', async () => {
        await subscribeToMailerLite({ email: 'a@example.com', consentVersion: '2026-11-29' })

        expect(sentBody()).toMatchObject({ newsletter: false, consent_version: '2026-11-29' })
    })

    it('leaves legacy payloads unchanged', async () => {
        await subscribeToMailerLite({
            email: 'a@example.com',
            name: 'Ana',
            groupId: '123',
            fields: { utm_source: 'ig' },
            ctaText: 'Nice',
        })

        expect(sentBody()).toEqual({
            email: 'a@example.com',
            name: 'Ana',
            groupId: '123',
            fields: { utm_source: 'ig' },
        })
    })
})
