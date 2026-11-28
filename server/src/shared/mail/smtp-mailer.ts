import nodemailer from 'nodemailer'

import type { Mailer, MailMessage } from './mailer.js'

type SmtpMailerConfig = {
    host: string
    port: number
    secure: boolean
    user: string
    password: string
    from: string
}

type SmtpMailerPolicy = {
    allowInsecureLoopback?: boolean
}

export class SmtpMailer implements Mailer {
    private readonly transporter

    constructor(private readonly config: SmtpMailerConfig, policy: SmtpMailerPolicy = {}) {
        const allowInsecureLoopback = policy.allowInsecureLoopback === true
        if (allowInsecureLoopback && config.host !== '127.0.0.1' && config.host !== '::1') {
            throw new Error('Insecure SMTP is allowed only for an explicit loopback IP.')
        }
        this.transporter = nodemailer.createTransport({
            host: config.host,
            port: config.port,
            secure: config.secure,
            // The regular factory never opts into plaintext, including on 587.
            requireTLS: !config.secure && !allowInsecureLoopback,
            // Nodemailer's defaults can keep a worker blocked for ten minutes
            // after maintenance has already reported its cycle timeout.
            connectionTimeout: 10_000,
            greetingTimeout: 10_000,
            dnsTimeout: 10_000,
            socketTimeout: 30_000,
            auth: {
                user: config.user,
                pass: config.password,
            },
        })
    }

    async send(message: MailMessage) {
        await this.transporter.sendMail({
            from: this.config.from,
            ...message,
        })
    }

    async verify() {
        await this.transporter.verify()
    }
}
