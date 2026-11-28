# Notification Delivery Semantics

## In-app delivery

Security and booking notifications are persisted through the outbox. An idempotency key prevents duplicate records when a worker retries the same event.

## Email delivery

Email delivery is opt-in through the account-level email preference. Booking email delivery additionally respects the booking-specific preference. In-app security notices remain enabled even when email is disabled.

## Failure handling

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
