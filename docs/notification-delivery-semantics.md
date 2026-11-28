# Notification Delivery Semantics

## In-app delivery

Security and booking notifications are persisted through the outbox. An idempotency key prevents duplicate records when a worker retries the same event.

## Email delivery

Email delivery is opt-in through the account-level email preference. Booking email delivery additionally respects the booking-specific preference. In-app security notices remain enabled even when email is disabled.

## Failure handling

The default transport must use implicit TLS (`SMTP_SECURE=true`) or require
STARTTLS before authenticating or sending a message (`SMTP_SECURE=false`).
A server without STARTTLS must fail before SMTP AUTH. The ordinary mailer
factory never enables plaintext. A direct test-harness opt-in is limited to
the literal loopback IPs `127.0.0.1` and `::1`; hostnames and remote/private
network IPs cannot use that exception. Certificate verification remains enabled.

The [SMTP integration regression](../server/src/modules/outbox/outbox-smtp.integration.test.ts)
uses the real Nodemailer transport over loopback TCP and disposable PostgreSQL.
It verifies refusal before AUTH when STARTTLS is absent, all four live/expired
token templates, recipient-rejection retry and greeting/DATA stalls. The
separate [policy tests](../server/src/shared/mail/smtp-mailer.test.ts) deny the
plaintext opt-in for remote IPs and hostnames. Production provider/TLS and
sender-domain authentication remain external acceptance.

SMTP connection establishment (including DNS) and greeting wait have explicit
10-second limits; socket inactivity is limited to 30 seconds. The previous
SDK defaults allowed 2-minute connection establishment and 10-minute idle
connections. These are I/O limits, not a total SMTP transaction deadline:
a peer that keeps sending data can extend the transaction. Maintenance's
cycle reporting timeout does not cancel an active SMTP transaction.

Acceptance uses a loopback SMTP server and disposable PostgreSQL: live links
must reach SMTP before the event becomes completed; expired links must never
be transmitted; a temporary recipient rejection must preserve the retry token;
missing greeting and missing DATA acknowledgement must release the operation
within the configured idle/greeting budget. An uncertain DATA outcome does
not establish that the remote server rejected the message; retries may duplicate
email. Sender-domain authentication and real-provider TLS/delivery remain
external acceptance.

Outbox events are claimed with a lease, retried with bounded attempts, and moved to `dead_letter` after the final failed attempt. Errors are length-limited before persistence.

Delivery failures retain the token until the final attempt. A failed database
write after successful delivery aborts the cycle and leaves the persisted
processing claim available for stale recovery. SMTP acceptance and PostgreSQL
commit are separate operations. A recovered event can deliver the same email
again after an uncertain result.

Password reset, password setup, email verification and provider invitation
links are checked immediately before dispatch. An expired link is moved to
`dead_letter` on its first delivery attempt and its token is redacted.
The user must request a fresh link through the corresponding account action.

The PostgreSQL [recovery regression](../server/src/modules/outbox/outbox-recovery.integration.test.ts)
injects a completion-write failure with a real database trigger. It verifies
the committed claim and original token survive, fresh claims are not retried,
stale claims recover, and an exhausted final claim is dead-lettered without
another delivery. All four expired token templates are also checked against
persisted rows. The mail transport is synthetic; this is not SMTP acceptance.

## Booking reminders

The maintenance worker queues a booking reminder when the appointment is in
the configured `BOOKING_REMINDER_HOURS` window. The default is 24 hours and
the safe operator range is 1 to 168 hours. The reminder remains idempotent and
delivery still requires both the account-level and booking-specific email
preferences.

## Retention

Notifications older than the configured retention period are removed by the maintenance cycle. The default is 180 days and the accepted maximum is 730 days.
