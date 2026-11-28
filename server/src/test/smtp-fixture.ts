import { createServer } from 'node:net'
import type { Socket } from 'node:net'

type SmtpMode = 'accept' | 'reject-recipient' | 'stall-greeting' | 'stall-data'

export async function startSmtpFixture(initialMode: SmtpMode = 'accept') {
    let mode = initialMode
    let targetRecipient: string | undefined
    let authenticationAttempts = 0
    const sockets = new Set<Socket>()
    const messages: Array<{ recipients: string[]; raw: string; accepted: boolean }> = []
    const server = createServer(socket => {
        sockets.add(socket)
        socket.setEncoding('utf8')
        socket.on('error', () => undefined)
        socket.on('close', () => { sockets.delete(socket) })
        let buffered = ''
        let data = false
        let lines: string[] = []
        let recipients: string[] = []
        if (mode !== 'stall-greeting') socket.write('220 localhost synthetic SMTP fixture\r\n')
        socket.on('data', (chunk: string) => {
            buffered += chunk
            if (buffered.length > 2_097_152) { socket.destroy(); return }
            let boundary: number
            while ((boundary = buffered.indexOf('\r\n')) >= 0) {
                const line = buffered.slice(0, boundary)
                buffered = buffered.slice(boundary + 2)
                if (data) {
                    if (line !== '.') { lines.push(line); continue }
                    data = false
                    const stalled = mode === 'stall-data' && (!targetRecipient || recipients.includes(targetRecipient))
                    messages.push({ recipients: [...recipients], raw: lines.join('\r\n'), accepted: !stalled })
                    if (!stalled) socket.write('250 2.0.0 queued locally\r\n')
                    continue
                }
                if (/^(?:EHLO|HELO)\b/i.test(line)) socket.write('250-localhost\r\n250-AUTH PLAIN\r\n250 SIZE 2097152\r\n')
                else if (/^AUTH PLAIN\b/i.test(line)) { authenticationAttempts += 1; socket.write('235 2.7.0 synthetic authentication accepted\r\n') }
                else if (/^MAIL FROM:/i.test(line)) { recipients = []; socket.write('250 2.1.0 sender accepted\r\n') }
                else if (/^RCPT TO:/i.test(line)) {
                    const recipient = line.slice(8).trim().replace(/^<|>$/g, '')
                    if (mode === 'reject-recipient' && (!targetRecipient || targetRecipient === recipient)) socket.write('450 4.2.0 synthetic temporary recipient failure\r\n')
                    else { recipients.push(recipient); socket.write('250 2.1.5 recipient accepted\r\n') }
                } else if (/^DATA$/i.test(line)) { data = true; lines = []; socket.write('354 end with a dot\r\n') }
                else if (/^QUIT$/i.test(line)) socket.end('221 2.0.0 goodbye\r\n')
                else if (/^(?:RSET|NOOP)\b/i.test(line)) socket.write('250 2.0.0 ok\r\n')
                else socket.write('500 unsupported synthetic SMTP command\r\n')
            }
        })
    })
    await new Promise<void>((resolve, reject) => {
        server.once('error', reject)
        server.listen(0, '127.0.0.1', () => { server.removeListener('error', reject); resolve() })
    })
    const address = server.address()
    if (!address || typeof address === 'string') throw new Error('Expected a loopback SMTP port')
    return {
        port: address.port,
        messages,
        get authenticationAttempts() { return authenticationAttempts },
        setMode: (nextMode: SmtpMode) => { mode = nextMode },
        setTargetRecipient: (recipient: string) => { targetRecipient = recipient },
        close: async () => {
            for (const socket of sockets) socket.destroy()
            await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve()))
        },
    }
}
