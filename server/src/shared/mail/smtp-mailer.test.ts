import { describe, expect, it } from 'vitest'

import { SmtpMailer } from './smtp-mailer.js'

const config = { port: 587, secure: false, user: 'synthetic-user', password: 'synthetic-password', from: 'sender@example.test' }

describe('SMTP plaintext exception', () => {
    it.each(['smtp.example.test', 'localhost', '127.0.0.1.attacker.test', '192.168.1.2', '[::1]'])(
        'rejects an insecure exception for %s', host => {
            expect(() => new SmtpMailer({ ...config, host }, { allowInsecureLoopback: true }))
                .toThrow('Insecure SMTP is allowed only for an explicit loopback IP.')
        },
    )

    it.each(['127.0.0.1', '::1'])('allows an explicit synthetic loopback fixture at %s', host => {
        expect(() => new SmtpMailer({ ...config, host }, { allowInsecureLoopback: true })).not.toThrow()
    })
})
