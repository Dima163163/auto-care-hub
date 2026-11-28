import type { FastifyInstance, FastifyRequest } from 'fastify'
import { getPublicProviderIndex, publicProviderIndexQuerySchema } from './public-provider-index.service.js'

import { env } from '../../config/env.js'
import { requireAuth, requireVerifiedEmail } from '../auth/require-auth.js'
import { requireRecentPrivilegedMfa } from '../auth/privileged-step-up.service.js'
import { checkRateLimit, checkRateLimitRedis, createRateLimitPreHandler, getAuthenticatedUserRateLimitIdentifier } from '../../shared/security/rate-limit.js'
import { isRedisEnabled } from '../../shared/redis/redis.js'
import { getOptionalIdempotencyKey } from '../../shared/http/idempotency-key.js'
import { validateBody, validateParams, validateQuery } from '../../shared/validation/validate.js'
import { acceptAutoCareProviderInvitationSchema, autoCareAppealParamsSchema, autoCareAvailabilityQuerySchema, autoCareBroadcastParamsSchema, autoCareCapacityResourceParamsSchema, autoCareCapacityResourceQuerySchema, autoCareCapacityReservationQuerySchema, autoCareChatBlockParamsSchema, autoCareChatConversationQuerySchema, autoCareChatThreadListQuerySchema, autoCareChatEmergencyAccessQuerySchema, autoCareChatParamsSchema, autoCareChatReportsQuerySchema, autoCareCommunicationSettingsSchema, autoCareDiscoveryQuerySchema, autoCareFairPriceQuerySchema, autoCareFeaturedReviewsQuerySchema, autoCareFavoriteParamsSchema, autoCareFleetParamsSchema, autoCareLocationZonesQuerySchema, autoCareMarketParamsSchema, autoCareOfferParamsSchema, autoCareProviderInvitationParamsSchema, autoCareProviderMembershipParamsSchema, autoCareProviderOffersQuerySchema, autoCareProviderParamsSchema, autoCareProviderReviewsQuerySchema, autoCareReviewOnlyParamsSchema, autoCareReviewParamsSchema, autoCareServiceAttachmentParamsSchema, autoCareServiceConversationQuerySchema, autoCareServiceMessageParamsSchema, autoCareServiceRequestParamsSchema, autoCareServiceRequestListQuerySchema, autoCareQuoteDecisionSchema, cancelAutoCareServiceRequestSchema, completeAutoCareServiceRequestSchema, createAutoCareAppealSchema, createAutoCareBroadcastOfferSchema, createAutoCareBroadcastRequestSchema, createAutoCareCapacityResourceSchema, createAutoCareChatBlockSchema, createAutoCareChatReportSchema, createAutoCareChatSchema, createAutoCareExpertQuestionSchema, createAutoCareFavoriteSchema, createAutoCareFleetSchema, createAutoCareFleetVehicleSchema, createAutoCareGuaranteeClaimSchema, createAutoCareCatalogGapRequestSchema, createAutoCareProviderChangeRequestSchema, createAutoCareProviderInvitationSchema, createAutoCareReviewPromoSchema, createAutoCareReviewSchema, createAutoCareServiceAttachmentSchema, createAutoCareServiceMessageSchema, createAutoCareServiceOfferSchema, createAutoCareServiceQuoteSchema, createAutoCareServiceRequestSchema, createAutoCareRescheduleSchema, decideAutoCareRescheduleSchema, grantAutoCareBonusSchema, markAutoCareNoShowSchema, ownerAutoCareBonusProgramSchema, ownerAutoCareProviderChangeRequestParamsSchema, ownerAutoCareProviderSchema, ownerAutoCareReviewsQuerySchema, redeemAutoCareBonusSchema, redeemAutoCareReviewPromoSchema, serviceMessageOfferDecisionSchema, syncAutoCareFavoritesSchema, updateAutoCareCapacityResourceSchema, updateAutoCareOfferSchema, updateAutoCareReviewSchema, uploadAutoCareProviderLogoSchema, uploadAutoCareProviderMediaSchema } from './autocare.schemas.js'
import { createAutoCareReview, createOwnerAutoCareCapacityResource, createOwnerAutoCareProvider, createOwnerAutoCareReviewPromo, getAutoCareDiscovery, getAutoCareLocationZones, getAutoCareMarkets, getAutoCareProviderLogo, getAutoCareProviderOffers, getAutoCareProviderProfile, getAutoCareProviderReviews, getAutoCareServiceDefinitions, getFeaturedAutoCareReviews, getMyAutoCareReviews, getOwnerAutoCareCapacityReservations, getOwnerAutoCareCapacityResources, getOwnerAutoCareProviderReviews, getOwnerAutoCareProviders, getOwnerAutoCareReviews, redeemAutoCareReviewPromo, saveAutoCareProviderLogo, saveAutoCareProviderMedia, updateClientAutoCareReview, updateOwnerAutoCareCapacityResource, updateOwnerAutoCareCommunicationSettings, updateOwnerAutoCareOffer } from './autocare.service.js'
import { vehicleCatalogRoutes } from './vehicle-catalog.routes.js'
import { decodeAutoCareProviderLogo } from './autocare-provider-logo-storage.js'
import { decodeAutoCareProviderMedia, readAutoCareProviderMedia, type AutoCareProviderMediaKind } from './autocare-provider-media-storage.js'
import { acceptAutoCareServiceQuote, assertAutoCareServiceRequestRealtimeAccess, cancelAutoCareServiceRequest, completeAutoCareServiceRequest, confirmAutoCareServiceRequest, confirmOwnerAutoCareServiceRequest, createAutoCareServiceAttachment, createAutoCareServiceMessage, createAutoCareServiceOffer, createAutoCareServiceQuote, createAutoCareServiceRequest, decideAutoCareServiceOffer, decideAutoCareServiceReschedule, declineAutoCareServiceQuote, getAutoCareAvailability, getAutoCareServiceAttachment, getAutoCareServiceRequest, getAutoCareServiceRequestConversation, getMyAutoCareServiceRequestPage, getOwnerAutoCareServiceRequestPage, markAutoCareServiceConversationRead, markAutoCareServiceRequestNoShow, requestAutoCareServiceReschedule } from './autocare-request.service.js'
import { closeServiceChatGateway, sendServiceChatEvent, subscribeServiceChat } from './service-chat.gateway.js'
import { assertAutoCareChatRealtimeAccess, createAutoCareChat, createAutoCareChatAttachment, createAutoCareChatBlock, createAutoCareChatMessage, createAutoCareChatReport, deleteAutoCareChatMessage, getAutoCareChat, getAutoCareChatAccessContext, getAutoCareChatAttachment, getAutoCareChatThreadForRequest, listMyAutoCareChatReports, getMyAutoCareChats, markAutoCareChatRead, revokeAutoCareChatBlock } from './autocare-chat.service.js'
import { createAutoCareBroadcastOffer, createAutoCareBroadcastRequest, createAutoCareExpertQuestion, createAutoCareFleet, createAutoCareFleetVehicle, createAutoCareGuaranteeClaim, getAutoCareFairPrice, getAutoCareProviderTrust, getAutoCareRepairTimeline, getMyAutoCareBroadcastRequests, getMyAutoCareExpertQuestions, getMyAutoCareFleets, getMyAutoCareGuaranteeClaims, getOwnerAutoCareBroadcastRequests, getAutoCareBroadcastRequest } from './autocare-marketplace.service.js'
import { addAutoCareFavorite, getMyAutoCareFavorites, removeAutoCareFavorite, syncAutoCareFavorites } from './autocare-favorites.service.js'
import { getMyAutoCareBonusAccounts, getOwnerAutoCareBonusLiability, getOwnerAutoCareBonusProgram, grantAutoCareBonus, redeemAutoCareBonus, upsertOwnerAutoCareBonusProgram } from './autocare-bonus.service.js'
import { recordAuditLog } from '../admin/audit-log.service.js'
import { AuditAction } from '../../entities/audit-log/audit-log.entity.js'
import { AutoCareChatReportCategory } from '../../entities/automotive/chat-moderation.entity.js'
import { UserRole } from '../../entities/user/user.entity.js'
import { getOwnerAutoCareProviderAnalytics, recordAutoCareProviderProfileOpen } from './autocare-analytics.service.js'
import { acceptProviderInvitation, createOwnerProviderInvitation, listOwnerProviderMemberships, revokeOwnerProviderInvitation, revokeOwnerProviderMembership } from './provider-membership.service.js'
import { cancelOwnerProviderChangeRequest, createOwnerProviderChangeRequest, listOwnerProviderChangeRequests } from './provider-change-request.service.js'
import { createAutoCareCatalogGapRequest } from './catalog-gap.service.js'
import { createAutoCareAppeal, getMyAutoCareAppeals, withdrawAutoCareAppeal } from './appeal.service.js'
import { listOwnerAutoCareEvidence } from './moderation-evidence.service.js'
import { getOwnerWorkspaceAccess } from './provider-access.service.js'
import { autoCareCommunityRoutes } from './autocare-community.routes.js'
import { requireExceptionalChatReadStepUp } from './exceptional-read-step-up.js'

const serviceRequestRateLimit = createRateLimitPreHandler({ maxRequests: 10, scope: 'autocare:request', windowMs: 60 * 1000, keyResolvers: [getAuthenticatedUserRateLimitIdentifier] })
const serviceRequestTransitionRateLimit = createRateLimitPreHandler({ maxRequests: 30, scope: 'autocare:request-transition', windowMs: 60 * 1000, keyResolvers: [getAuthenticatedUserRateLimitIdentifier] })
const autoCareMutationRateLimit = createRateLimitPreHandler({ maxRequests: 20, scope: 'autocare:mutation', windowMs: 60 * 1000, keyResolvers: [getAuthenticatedUserRateLimitIdentifier] })
const autoCareUploadRateLimit = createRateLimitPreHandler({ maxRequests: 10, scope: 'autocare:upload', windowMs: 60 * 60 * 1000, keyResolvers: [getAuthenticatedUserRateLimitIdentifier] })
const autoCareDiscoveryRateLimit = createRateLimitPreHandler({ maxRequests: 120, scope: 'autocare:discovery', windowMs: 60 * 1000 })
const autoCareTrustRateLimit = createRateLimitPreHandler({ maxRequests: 30, scope: 'autocare:trust', windowMs: 60 * 1000 })
const autoCareAvailabilityRateLimit = createRateLimitPreHandler({ maxRequests: 60, scope: 'autocare:availability', windowMs: 60 * 1000 })
const autoCareWebSocketConnectionRateLimit = createRateLimitPreHandler({ maxRequests: 30, scope: 'autocare:chat-ws-connect', windowMs: 60 * 1000, keyResolvers: [getWebSocketUserRateLimitIdentifier] })
const MAX_WEBSOCKET_MESSAGE_BYTES = 64 * 1024
const MAX_WEBSOCKET_EVENTS_PER_MINUTE = 120
const webSocketEventRateLimit = { maxRequests: MAX_WEBSOCKET_EVENTS_PER_MINUTE, scope: 'autocare:chat-ws-event', windowMs: 60 * 1000 }

function getWebSocketToken(request: FastifyRequest) {
    const rawProtocols = request.headers['sec-websocket-protocol']
    const protocols = Array.isArray(rawProtocols)
        ? rawProtocols
        : typeof rawProtocols === 'string'
            ? rawProtocols.split(',').map((value) => value.trim())
            : []
    const bearerProtocol = protocols.find((protocol) => protocol.startsWith('bearer.'))
    return bearerProtocol?.slice('bearer.'.length) ?? ''
}

function getWebSocketUserRateLimitIdentifier(request: FastifyRequest) {
    const token = getWebSocketToken(request)
    if (!token) return undefined
    const rateLimitRequest = { ...request, headers: { ...request.headers, authorization: `Bearer ${token}` } } as FastifyRequest
    return getAuthenticatedUserRateLimitIdentifier(rateLimitRequest)
}

async function allowWebSocketUserEvent(identifier: string) {
    const bucket = `user:${identifier}`
    const result = isRedisEnabled()
        ? await checkRateLimitRedis(bucket, webSocketEventRateLimit)
        : checkRateLimit(bucket, webSocketEventRateLimit)
    return result.allowed
}

function isAllowedWebSocketOrigin(request: FastifyRequest) {
    const origin = request.headers.origin
    return !origin || env.corsOrigins.includes(origin)
}

function getWebSocketPayloadSize(raw: unknown) {
    if (typeof raw === 'string') return Buffer.byteLength(raw)
    if (Buffer.isBuffer(raw)) return raw.byteLength
    if (raw instanceof ArrayBuffer) return raw.byteLength
    if (Array.isArray(raw)) return raw.reduce((total, chunk) => total + (Buffer.isBuffer(chunk) ? chunk.byteLength : 0), 0)
    return Number.MAX_SAFE_INTEGER
}

function createWebSocketEventGuard() {
    let windowStartedAt = Date.now()
    let eventCount = 0

    return () => {
        const now = Date.now()
        if (now - windowStartedAt >= 60_000) {
            windowStartedAt = now
            eventCount = 0
        }
        eventCount += 1
        return eventCount <= MAX_WEBSOCKET_EVENTS_PER_MINUTE
    }
}

async function requireChatActionUser(request: FastifyRequest, verifiedEmail = true) {
    const user = verifiedEmail ? await requireVerifiedEmail(request) : await requireAuth(request)
    if (user.role === UserRole.Admin || user.role === UserRole.SuperAdmin) {
        await requireRecentPrivilegedMfa(request)
    }
    return user
}

async function requireFreshMfaForPrivilegedUser(request: FastifyRequest, verifiedEmail = false) {
    const user = verifiedEmail ? await requireVerifiedEmail(request) : await requireAuth(request)
    if (user.role === UserRole.Admin || user.role === UserRole.SuperAdmin) {
        await requireRecentPrivilegedMfa(request)
    }
    return user
}

export async function autoCareRoutes(app: FastifyInstance) {
    app.addHook('onClose', async () => closeServiceChatGateway())
    await app.register(vehicleCatalogRoutes)
    await app.register(autoCareCommunityRoutes)
    app.get('/v1/markets', async () => getAutoCareMarkets())
    app.get('/v1/markets/:marketId/zones', async (request) => {
        const params = validateParams(autoCareMarketParamsSchema, request.params)
        const query = validateQuery(autoCareLocationZonesQuerySchema, request.query)
        const coordinates = query.latitude !== undefined && query.longitude !== undefined ? { latitude: query.latitude, longitude: query.longitude } : undefined
        return getAutoCareLocationZones(params.marketId, query.parentId, coordinates, query.limit)
    })
    app.get('/v1/service-definitions', async () => getAutoCareServiceDefinitions())
    app.post('/v1/catalog-gap-requests', { preHandler: autoCareMutationRateLimit }, async (request) => createAutoCareCatalogGapRequest(await requireVerifiedEmail(request), validateBody(createAutoCareCatalogGapRequestSchema, request.body)))
    app.get('/v1/fair-price', async (request) => getAutoCareFairPrice(validateQuery(autoCareFairPriceQuerySchema, request.query)))
    app.get('/v1/reviews/featured', async (request) => getFeaturedAutoCareReviews(validateQuery(autoCareFeaturedReviewsQuerySchema, request.query).limit))
    app.post('/v1/autocare-appeals', { preHandler: autoCareMutationRateLimit }, async (request) => createAutoCareAppeal(await requireVerifiedEmail(request), validateBody(createAutoCareAppealSchema, request.body)))
    app.get('/v1/autocare-appeals/my', async (request) => getMyAutoCareAppeals(await requireAuth(request)))
    app.delete('/v1/autocare-appeals/:appealId', { preHandler: autoCareMutationRateLimit }, async (request) => withdrawAutoCareAppeal(await requireVerifiedEmail(request), validateParams(autoCareAppealParamsSchema, request.params).appealId))
    app.get('/uploads/autocare/logos/:fileName', async (request, reply) => {
        const logo = await getAutoCareProviderLogo(String((request.params as { fileName: string }).fileName))
        return reply.header('cache-control', 'public, max-age=31536000, immutable').type('image/webp').send(logo)
    })
    app.get('/uploads/autocare/media/:kind/:fileName', async (request, reply) => {
        const params = request.params as { kind: string; fileName: string }
        if (params.kind !== 'cover' && params.kind !== 'gallery') return reply.code(404).send()
        const image = await readAutoCareProviderMedia(params.kind, params.fileName)
        return reply.header('cache-control', 'public, max-age=31536000, immutable').type('image/webp').send(image)
    })
    app.get('/v1/seo/providers', { preHandler: autoCareDiscoveryRateLimit }, async (request, reply) => {
        const response = await getPublicProviderIndex(validateQuery(publicProviderIndexQuerySchema, request.query))
        return reply.header('cache-control', 'public, max-age=300').send(response)
    })
    app.get('/v1/discovery/providers', { preHandler: autoCareDiscoveryRateLimit }, async (request, reply) => {
        const response = await getAutoCareDiscovery(validateQuery(autoCareDiscoveryQuerySchema, request.query))
        return reply.header('cache-control', 'public, max-age=5, stale-while-revalidate=15').send(response)
    })
    app.get('/v1/favorites/providers', async (request) => getMyAutoCareFavorites(await requireAuth(request)))
    app.post('/v1/favorites/providers/sync', { preHandler: autoCareMutationRateLimit }, async (request) => syncAutoCareFavorites(await requireVerifiedEmail(request), validateBody(syncAutoCareFavoritesSchema, request.body).providerIds))
    app.post('/v1/favorites/providers/:providerId', { preHandler: autoCareMutationRateLimit }, async (request) => {
        const user = await requireVerifiedEmail(request)
        const params = validateParams(autoCareFavoriteParamsSchema, request.params)
        return addAutoCareFavorite(user, params.providerId, validateBody(createAutoCareFavoriteSchema, request.body).locationId)
    })
    app.delete('/v1/favorites/providers/:providerId', { preHandler: autoCareMutationRateLimit }, async (request) => removeAutoCareFavorite(await requireVerifiedEmail(request), validateParams(autoCareFavoriteParamsSchema, request.params).providerId))
    app.get('/v1/providers/:providerId', async (request) => {
        const providerId = validateParams(autoCareProviderParamsSchema, request.params).providerId
        const profile = await getAutoCareProviderProfile(providerId)
        void recordAutoCareProviderProfileOpen(providerId)
        return profile
    })
    app.get('/v1/providers/:providerId/reviews', async (request) => {
        const params = validateParams(autoCareProviderParamsSchema, request.params)
        const query = validateQuery(autoCareProviderReviewsQuerySchema, request.query)
        return getAutoCareProviderReviews(params.providerId, query.limit)
    })
    app.get('/v1/providers/:providerId/trust', { preHandler: autoCareTrustRateLimit }, async (request) => getAutoCareProviderTrust(validateParams(autoCareProviderParamsSchema, request.params).providerId))
    app.get('/v1/providers/:providerId/availability', { preHandler: autoCareAvailabilityRateLimit }, async (request) => {
        const params = validateParams(autoCareProviderParamsSchema, request.params)
        const query = validateQuery(autoCareAvailabilityQuerySchema, request.query)
        return getAutoCareAvailability(params.providerId, query.locationId, query.offeringId, query.date)
    })
    app.get('/v1/providers/:providerId/offers', async (request) => {
        const params = validateParams(autoCareProviderParamsSchema, request.params)
        const query = validateQuery(autoCareProviderOffersQuerySchema, request.query)
        return getAutoCareProviderOffers(params.providerId, query.serviceId)
    })
    app.get('/v1/bonuses/my', async (request) => getMyAutoCareBonusAccounts(await requireAuth(request)))
    app.post('/v1/bonuses/redeem', { preHandler: autoCareMutationRateLimit }, async (request) => {
        const user = await requireVerifiedEmail(request)
        return redeemAutoCareBonus(user, validateBody(redeemAutoCareBonusSchema, request.body), getOptionalIdempotencyKey(request.headers) ?? null)
    })
    app.get('/owner/autocare-providers', async (request) => getOwnerAutoCareProviders(await requireFreshMfaForPrivilegedUser(request, true)))
    app.get('/owner/autocare-providers/:providerId/resources', async (request) => {
        const user = await requireFreshMfaForPrivilegedUser(request, true)
        const params = validateParams(autoCareProviderParamsSchema, request.params)
        const query = validateQuery(autoCareCapacityResourceQuerySchema, request.query)
        return getOwnerAutoCareCapacityResources(user, params.providerId, query.locationId)
    })
    app.get('/owner/autocare-providers/:providerId/resource-reservations', async (request) => {
        const user = await requireFreshMfaForPrivilegedUser(request, true)
        const params = validateParams(autoCareProviderParamsSchema, request.params)
        const query = validateQuery(autoCareCapacityReservationQuerySchema, request.query)
        return getOwnerAutoCareCapacityReservations(user, params.providerId, query)
    })
    app.get('/owner/autocare-providers/:providerId/evidence', async (request) => {
        const user = await requireFreshMfaForPrivilegedUser(request, true)
        const params = validateParams(autoCareProviderParamsSchema, request.params)
        const result = await listOwnerAutoCareEvidence(user, params.providerId)
        await recordAuditLog({
            actorId: user.id,
            action: AuditAction.AutoCareEvidenceViewed,
            targetId: params.providerId,
            targetType: 'autocare_provider_evidence',
            metadata: { itemCount: result.length },
            request,
        })
        return result
    })
    app.post('/owner/autocare-providers/:providerId/resources', { preHandler: autoCareMutationRateLimit }, async (request) => {
        const user = await requireFreshMfaForPrivilegedUser(request, true)
        const params = validateParams(autoCareProviderParamsSchema, request.params)
        const body = validateBody(createAutoCareCapacityResourceSchema, request.body)
        return createOwnerAutoCareCapacityResource(user, params.providerId, body)
    })
    app.patch('/owner/autocare-providers/:providerId/resources/:resourceId', { preHandler: autoCareMutationRateLimit }, async (request) => {
        const user = await requireFreshMfaForPrivilegedUser(request, true)
        const params = validateParams(autoCareCapacityResourceParamsSchema, request.params)
        const body = validateBody(updateAutoCareCapacityResourceSchema, request.body)
        return updateOwnerAutoCareCapacityResource(user, params.providerId, params.resourceId, body)
    })
    app.patch('/owner/autocare-providers/:providerId/communication-settings', { preHandler: autoCareMutationRateLimit }, async (request) => {
        const user = await requireFreshMfaForPrivilegedUser(request, true)
        const providerId = validateParams(autoCareProviderParamsSchema, request.params).providerId
        const body = validateBody(autoCareCommunicationSettingsSchema, request.body)
        const result = await updateOwnerAutoCareCommunicationSettings(user, providerId, body)
        await recordAuditLog({
            actorId: user.id,
            action: AuditAction.AutoCareCommunicationSettingsUpdated,
            targetId: providerId,
            targetType: 'autocare_provider',
            metadata: {
                chatEnabled: body.chatEnabled,
                phoneBookingEnabled: body.phoneBookingEnabled,
                callbackEnabled: body.callbackEnabled,
                requestPhotosEnabled: body.requestPhotosEnabled,
                responseWindowMinutes: body.responseWindowMinutes,
            },
            request,
        })
        return result
    })
    app.get('/owner/workspace-access', async (request) => getOwnerWorkspaceAccess((await requireFreshMfaForPrivilegedUser(request, true)).id))
    app.get('/owner/autocare-providers/:providerId/members', async (request) => {
        const user = await requireFreshMfaForPrivilegedUser(request, true)
        const providerId = validateParams(autoCareProviderParamsSchema, request.params).providerId
        const result = await listOwnerProviderMemberships(user, providerId)
        await recordAuditLog({
            actorId: user.id,
            action: AuditAction.AutoCareMembershipViewed,
            targetId: providerId,
            targetType: 'autocare_provider_memberships',
            metadata: { itemCount: result.memberships.length + result.invitations.length },
            request,
        })
        return result
    })
    app.post('/owner/autocare-providers/:providerId/members/invitations', { preHandler: autoCareMutationRateLimit }, async (request) => {
        const user = await requireFreshMfaForPrivilegedUser(request, true)
        const providerId = validateParams(autoCareProviderParamsSchema, request.params).providerId
        const body = validateBody(createAutoCareProviderInvitationSchema, request.body)
        const result = await createOwnerProviderInvitation(user, providerId, body)
        await recordAuditLog({
            actorId: user.id,
            action: AuditAction.AutoCareMembershipChanged,
            targetId: result.id,
            targetType: 'autocare_provider_invitation',
            metadata: { operation: 'invited', providerId, locationId: result.locationId, role: result.role },
            request,
        })
        return result
    })
    app.delete('/owner/autocare-providers/:providerId/members/invitations/:invitationId', { preHandler: autoCareMutationRateLimit }, async (request) => {
        const user = await requireFreshMfaForPrivilegedUser(request, true)
        const params = validateParams(autoCareProviderInvitationParamsSchema, request.params)
        const result = await revokeOwnerProviderInvitation(user, params.providerId, params.invitationId)
        await recordAuditLog({ actorId: user.id, action: AuditAction.AutoCareMembershipChanged, targetId: result.id, targetType: 'autocare_provider_invitation', metadata: { operation: 'revoked', providerId: params.providerId }, request })
        return result
    })
    app.delete('/owner/autocare-providers/:providerId/members/:membershipId', { preHandler: autoCareMutationRateLimit }, async (request) => {
        const user = await requireFreshMfaForPrivilegedUser(request, true)
        const params = validateParams(autoCareProviderMembershipParamsSchema, request.params)
        const result = await revokeOwnerProviderMembership(user, params.providerId, params.membershipId)
        await recordAuditLog({ actorId: user.id, action: AuditAction.AutoCareMembershipChanged, targetId: result.id, targetType: 'autocare_provider_membership', metadata: { operation: 'revoked', providerId: params.providerId, locationId: result.locationId }, request })
        return result
    })
    app.post('/owner/autocare-provider-invitations/accept', { preHandler: autoCareMutationRateLimit }, async (request) => {
        const user = await requireFreshMfaForPrivilegedUser(request, true)
        const result = await acceptProviderInvitation(user, validateBody(acceptAutoCareProviderInvitationSchema, request.body).token)
        await recordAuditLog({ actorId: user.id, action: AuditAction.AutoCareMembershipChanged, targetId: result.membership.id, targetType: 'autocare_provider_membership', metadata: { operation: 'accepted', providerId: result.membership.providerId, locationId: result.membership.locationId, role: result.membership.role }, request })
        return result
    })
    app.get('/owner/autocare-providers/:providerId/change-requests', async (request) => {
        const user = await requireFreshMfaForPrivilegedUser(request, true)
        const providerId = validateParams(ownerAutoCareProviderChangeRequestParamsSchema, request.params).providerId
        return listOwnerProviderChangeRequests(user, providerId)
    })
    app.post('/owner/autocare-providers/:providerId/change-requests', { preHandler: autoCareMutationRateLimit }, async (request) => {
        const user = await requireFreshMfaForPrivilegedUser(request, true)
        const providerId = validateParams(ownerAutoCareProviderChangeRequestParamsSchema, request.params).providerId
        return createOwnerProviderChangeRequest(user, providerId, validateBody(createAutoCareProviderChangeRequestSchema, request.body))
    })
    app.delete('/owner/autocare-providers/:providerId/change-requests/:requestId', { preHandler: autoCareMutationRateLimit }, async (request) => {
        const user = await requireFreshMfaForPrivilegedUser(request, true)
        const params = validateParams(ownerAutoCareProviderChangeRequestParamsSchema.extend({ requestId: autoCareProviderParamsSchema.shape.providerId }), request.params)
        return cancelOwnerProviderChangeRequest(user, params.providerId, params.requestId)
    })
    app.get('/owner/autocare-providers/:providerId/analytics', async (request) => getOwnerAutoCareProviderAnalytics(await requireFreshMfaForPrivilegedUser(request, true), validateParams(autoCareProviderParamsSchema, request.params).providerId))
    app.get('/owner/autocare-providers/:providerId/bonus-program', async (request) => getOwnerAutoCareBonusProgram(await requireFreshMfaForPrivilegedUser(request, true), validateParams(autoCareProviderParamsSchema, request.params).providerId))
    app.get('/owner/autocare-providers/:providerId/bonus-liability', async (request) => getOwnerAutoCareBonusLiability(await requireFreshMfaForPrivilegedUser(request, true), validateParams(autoCareProviderParamsSchema, request.params).providerId))
    app.put('/owner/autocare-providers/:providerId/bonus-program', { preHandler: autoCareMutationRateLimit }, async (request) => {
        const user = await requireFreshMfaForPrivilegedUser(request, true)
        const providerId = validateParams(autoCareProviderParamsSchema, request.params).providerId
        return upsertOwnerAutoCareBonusProgram(user, providerId, validateBody(ownerAutoCareBonusProgramSchema, request.body))
    })
    app.post('/owner/autocare-providers/:providerId/bonus-accounts/:clientId/grants', { preHandler: autoCareMutationRateLimit }, async (request) => {
        const user = await requireFreshMfaForPrivilegedUser(request, true)
        const params = validateParams(autoCareProviderParamsSchema.extend({ clientId: autoCareProviderParamsSchema.shape.providerId }), request.params)
        const body = validateBody(grantAutoCareBonusSchema, request.body)
        const result = await grantAutoCareBonus(user, { ...body, providerId: params.providerId, clientId: params.clientId }, getOptionalIdempotencyKey(request.headers) ?? null)
        await recordAuditLog({ actorId: user.id, action: AuditAction.AutoCareBonusGranted, targetId: params.clientId, targetType: 'autocare_bonus_account', metadata: { providerId: params.providerId, points: body.points, reason: body.reason }, request })
        return result
    })
    app.patch('/owner/autocare-providers/:providerId/offers/:offerId', { preHandler: autoCareMutationRateLimit }, async (request) => {
        const user = await requireFreshMfaForPrivilegedUser(request, true)
        const params = validateParams(autoCareOfferParamsSchema, request.params)
        const body = validateBody(updateAutoCareOfferSchema, request.body)
        const result = await updateOwnerAutoCareOffer(user, params.providerId, params.offerId, body)
        await recordAuditLog({
            actorId: user.id,
            action: AuditAction.AutoCareOfferPriceUpdated,
            targetId: params.offerId,
            targetType: 'autocare_service_offering',
            metadata: {
                providerId: params.providerId,
                priceFromMinor: body.priceFromMinor,
                hasDescription: body.description !== null && body.description.trim().length > 0,
                bookingMode: body.bookingMode ?? null,
            },
            request,
        })
        return result
    })
    app.get('/owner/autocare-providers/:providerId/reviews', async (request) => {
        const user = await requireFreshMfaForPrivilegedUser(request, true)
        const params = validateParams(autoCareProviderParamsSchema, request.params)
        return getOwnerAutoCareProviderReviews(user, params.providerId)
    })
    app.get('/owner/autocare-reviews', async (request) => getOwnerAutoCareReviews(await requireFreshMfaForPrivilegedUser(request, true), validateQuery(ownerAutoCareReviewsQuerySchema, request.query).providerId))
    app.post('/owner/autocare-providers/:providerId/reviews/:reviewId/promos', { preHandler: autoCareMutationRateLimit }, async (request) => {
        const user = await requireFreshMfaForPrivilegedUser(request, true)
        const params = validateParams(autoCareReviewParamsSchema, request.params)
        const body = validateBody(createAutoCareReviewPromoSchema, request.body)
        const result = await createOwnerAutoCareReviewPromo(user, params.providerId, params.reviewId, body)
        await recordAuditLog({ actorId: user.id, action: AuditAction.AutoCareReviewDiscountIssued, targetId: result.id, targetType: 'autocare_review_promo', metadata: { providerId: params.providerId, reviewId: params.reviewId, discountPercent: result.discountPercent, expiresAt: result.expiresAt }, request })
        return result
    })
    app.post('/owner/autocare-providers/logo', { preHandler: autoCareUploadRateLimit, bodyLimit: 1_500_000 }, async (request) => {
        const user = await requireFreshMfaForPrivilegedUser(request, true)
        const body = validateBody(uploadAutoCareProviderLogoSchema, request.body)
        const content = decodeAutoCareProviderLogo(body.contentBase64)
        const result = await saveAutoCareProviderLogo(user, content)
        await recordAuditLog({
            actorId: user.id,
            action: AuditAction.AutoCareMediaUploaded,
            targetType: 'autocare_provider_logo_upload',
            metadata: { kind: 'logo', bytes: content.byteLength },
            request,
        })
        return result
    })
    app.post('/owner/autocare-providers/media', { preHandler: autoCareUploadRateLimit, bodyLimit: 9 * 1024 * 1024 }, async (request) => {
        const user = await requireFreshMfaForPrivilegedUser(request, true)
        const body = validateBody(uploadAutoCareProviderMediaSchema, request.body)
        const kind = body.kind as AutoCareProviderMediaKind
        const content = decodeAutoCareProviderMedia(body.contentBase64)
        const result = await saveAutoCareProviderMedia(user, kind, content)
        await recordAuditLog({
            actorId: user.id,
            action: AuditAction.AutoCareMediaUploaded,
            targetType: 'autocare_provider_media_upload',
            metadata: { kind, bytes: content.byteLength },
            request,
        })
        return result
    })
    app.post('/owner/autocare-providers', { preHandler: autoCareMutationRateLimit }, async (request) => createOwnerAutoCareProvider(await requireFreshMfaForPrivilegedUser(request, true), validateBody(ownerAutoCareProviderSchema, request.body)))
    app.post('/v1/service-requests', { preHandler: serviceRequestRateLimit }, async (request) => createAutoCareServiceRequest(await requireVerifiedEmail(request), {
        ...validateBody(createAutoCareServiceRequestSchema, request.body),
        idempotencyKey: getOptionalIdempotencyKey(request.headers),
        consentEvidence: {
            ipAddress: request.ip,
            userAgent: request.headers['user-agent'],
        },
    }))
    app.get('/v1/service-requests/my', async (request, reply) => {
        const user = await requireAuth(request)
        const query = validateQuery(autoCareServiceRequestListQuerySchema, request.query)
        const paged = query.cursor !== undefined || query.limit !== undefined
        const page = await getMyAutoCareServiceRequestPage(user, paged ? query : { limit: 100 })
        if (paged) return page
        reply.header('X-Next-Cursor', page.nextCursor ?? '')
        return page.items
    })
    app.get('/v1/service-requests/:requestId/timeline', async (request) => getAutoCareRepairTimeline(await requireFreshMfaForPrivilegedUser(request), validateParams(autoCareServiceRequestParamsSchema, request.params).requestId))
    app.post('/v1/broadcast-requests', { preHandler: serviceRequestRateLimit }, async (request) => createAutoCareBroadcastRequest(await requireVerifiedEmail(request), validateBody(createAutoCareBroadcastRequestSchema, request.body)))
    app.get('/v1/broadcast-requests/my', async (request) => getMyAutoCareBroadcastRequests(await requireAuth(request)))
    app.get('/v1/broadcast-requests/:broadcastId', async (request) => getAutoCareBroadcastRequest(await requireFreshMfaForPrivilegedUser(request), validateParams(autoCareBroadcastParamsSchema, request.params).broadcastId))
    app.post('/v1/guarantee-claims', { preHandler: autoCareMutationRateLimit }, async (request) => createAutoCareGuaranteeClaim(await requireVerifiedEmail(request), validateBody(createAutoCareGuaranteeClaimSchema, request.body)))
    app.get('/v1/guarantee-claims/my', async (request) => getMyAutoCareGuaranteeClaims(await requireAuth(request)))
    app.post('/v1/expert-questions', { preHandler: autoCareMutationRateLimit }, async (request) => createAutoCareExpertQuestion(await requireVerifiedEmail(request), validateBody(createAutoCareExpertQuestionSchema, request.body)))
    app.get('/v1/expert-questions/my', async (request) => getMyAutoCareExpertQuestions(await requireAuth(request)))
    app.get('/owner/fleets', async (request) => getMyAutoCareFleets(await requireAuth(request)))
    app.post('/owner/fleets', { preHandler: autoCareMutationRateLimit }, async (request) => createAutoCareFleet(await requireVerifiedEmail(request), validateBody(createAutoCareFleetSchema, request.body)))
    app.post('/owner/fleets/:fleetId/vehicles', { preHandler: autoCareMutationRateLimit }, async (request) => createAutoCareFleetVehicle(await requireVerifiedEmail(request), validateParams(autoCareFleetParamsSchema, request.params).fleetId, validateBody(createAutoCareFleetVehicleSchema, request.body)))
    app.get('/v1/chats', async (request) => {
        const user = await requireAuth(request)
        if (user.role === UserRole.Admin || user.role === UserRole.SuperAdmin) {
            await requireRecentPrivilegedMfa(request)
        }
        const result = await getMyAutoCareChats(user, validateQuery(autoCareChatThreadListQuerySchema, request.query))
        if (user.role === UserRole.Admin || user.role === UserRole.SuperAdmin) {
            await recordAuditLog({
                actorId: user.id,
                action: AuditAction.AutoCareChatIndexViewed,
                targetType: 'autocare_chat_threads',
                metadata: { accessorRole: user.role, itemCount: Array.isArray(result) ? result.length : result.items.length },
                request,
            })
        }
        return result
    })
    app.post('/v1/chats', { preHandler: autoCareMutationRateLimit }, async (request) => createAutoCareChat(await requireChatActionUser(request), validateBody(createAutoCareChatSchema, request.body)))
    app.get('/v1/service-requests/:requestId/chat-thread', async (request) => getAutoCareChatThreadForRequest(await requireAuth(request), validateParams(autoCareServiceRequestParamsSchema, request.params).requestId))
    app.post('/v1/chats/:chatId/reports', { preHandler: autoCareMutationRateLimit }, async (request) => {
        const user = await requireChatActionUser(request)
        const body = validateBody(createAutoCareChatReportSchema, request.body)
        return createAutoCareChatReport(user, validateParams(autoCareChatParamsSchema, request.params).chatId, { ...body, category: body.category as AutoCareChatReportCategory })
    })
    app.get('/v1/chats/:chatId/reports/mine', async (request) => {
        const query = validateQuery(autoCareChatReportsQuerySchema, request.query)
        return listMyAutoCareChatReports(await requireAuth(request), validateParams(autoCareChatParamsSchema, request.params).chatId, query)
    })
    app.delete('/v1/chats/:chatId/messages/:messageId', { preHandler: autoCareMutationRateLimit }, async (request) => {
        const user = await requireChatActionUser(request)
        const params = validateParams(autoCareChatParamsSchema.extend({ messageId: autoCareChatParamsSchema.shape.chatId }), request.params)
        return deleteAutoCareChatMessage(user, params.chatId, params.messageId)
    })
    app.post('/v1/chats/:chatId/blocks', { preHandler: autoCareMutationRateLimit }, async (request) => {
        const user = await requireVerifiedEmail(request)
        const params = validateParams(autoCareChatParamsSchema, request.params)
        const body = validateBody(createAutoCareChatBlockSchema, request.body)
        return createAutoCareChatBlock(user, params.chatId, body.blockedUserId, body.reason)
    })
    app.delete('/v1/chats/:chatId/blocks/:blockId', { preHandler: autoCareMutationRateLimit }, async (request) => {
        const user = await requireChatActionUser(request, false)
        const params = validateParams(autoCareChatBlockParamsSchema, request.params)
        return revokeAutoCareChatBlock(user, params.chatId, params.blockId)
    })
    app.post('/v1/chats/:chatId/read', async (request) => markAutoCareChatRead(await requireChatActionUser(request, false), validateParams(autoCareChatParamsSchema, request.params).chatId))
    app.post('/v1/chats/:chatId/attachments', { preHandler: serviceRequestTransitionRateLimit, bodyLimit: 14 * 1024 * 1024 }, async (request) => createAutoCareChatAttachment(await requireChatActionUser(request), validateParams(autoCareChatParamsSchema, request.params).chatId, validateBody(createAutoCareServiceAttachmentSchema, request.body)))
    app.get('/v1/chats/:chatId/attachments/:attachmentId', async (request, reply) => {
        const user = await requireAuth(request)
        const params = validateParams(autoCareChatParamsSchema.extend({ attachmentId: autoCareServiceAttachmentParamsSchema.shape.attachmentId }), request.params)
        const emergencyQuery = validateQuery(autoCareChatEmergencyAccessQuerySchema, request.query)
        if (user.role === UserRole.Admin || user.role === UserRole.SuperAdmin) {
            const accessContext = await getAutoCareChatAccessContext(user, params.chatId, emergencyQuery.emergencyReason)
            await requireExceptionalChatReadStepUp(request, user)
            await recordAuditLog({
                actorId: user.id,
                action: AuditAction.AutoCareEvidenceViewed,
                targetId: params.attachmentId,
                targetType: 'autocare_chat_attachment',
                metadata: { chatId: params.chatId, accessReasonCode: accessContext.accessScope, scope: 'attachment', threadType: accessContext.threadType, requestId: accessContext.requestId, emergencyReason: accessContext.emergencyReason },
                request,
            })
        }
        const attachment = await getAutoCareChatAttachment(user, params.chatId, params.attachmentId)
        if (attachment.signedUrl) {
            return reply
                .header('cache-control', 'private, no-store')
                .header('content-disposition', 'inline')
                .redirect(attachment.signedUrl)
        }
        return reply
            .header('cache-control', 'private, no-store')
            .header('x-content-type-options', 'nosniff')
            .header('content-disposition', 'inline')
            .header('etag', attachment.checksum ? `"${attachment.checksum}"` : undefined)
            .type(attachment.contentType)
            .send(attachment.content)
    })
    app.get('/v1/chats/:chatId/ws', { websocket: true, preHandler: autoCareWebSocketConnectionRateLimit }, async (socket, request) => {
        try {
            if (!isAllowedWebSocketOrigin(request)) {
                socket.close(1008, 'Origin not allowed')
                return
            }
            const token = getWebSocketToken(request)
            if (!token) {
                socket.close(4401, 'Unauthorized')
                return
            }
            const authRequest = token
                ? { ...request, headers: { ...request.headers, authorization: `Bearer ${token}` } } as FastifyRequest
                : request
            const user = await requireAuth(authRequest)
            const rateLimitIdentifier = getAuthenticatedUserRateLimitIdentifier(authRequest)
            if (!rateLimitIdentifier) {
                socket.close(4401, 'Unauthorized')
                return
            }
            const chatId = validateParams(autoCareChatParamsSchema, request.params).chatId
            const emergencyQuery = validateQuery(autoCareChatEmergencyAccessQuerySchema, request.query)
            const accessContext = await getAutoCareChatAccessContext(user, chatId, emergencyQuery.emergencyReason)
            if (user.role === UserRole.Admin || user.role === UserRole.SuperAdmin) {
                await requireExceptionalChatReadStepUp(authRequest, user)
                await recordAuditLog({
                    actorId: user.id,
                    action: AuditAction.AutoCareEvidenceViewed,
                    targetId: chatId,
                    targetType: 'autocare_chat_thread',
                    metadata: { accessReasonCode: accessContext.accessScope, scope: 'websocket_session', threadType: accessContext.threadType, requestId: accessContext.requestId, emergencyReason: accessContext.emergencyReason },
                    request,
                })
            }
            let unsubscribe: (() => void) | null = null
            const assertLiveAccess = async () => {
                const currentUser = await requireAuth(authRequest)
                await requireExceptionalChatReadStepUp(authRequest, currentUser)
                await assertAutoCareChatRealtimeAccess(currentUser, chatId)
                return currentUser
            }
            unsubscribe = subscribeServiceChat(chatId, socket, { authorize: async () => {
                await assertLiveAccess()
                return true
            } })
            sendServiceChatEvent(socket, { type: 'presence', threadId: chatId, payload: { connected: true } })
            const allowEvent = createWebSocketEventGuard()
            let authChecksInFlight = 0
            socket.on('message', (raw) => {
                if (getWebSocketPayloadSize(raw) > MAX_WEBSOCKET_MESSAGE_BYTES) {
                    socket.close(1009, 'WebSocket message limit exceeded')
                    return
                }
                if (!allowEvent()) {
                    socket.close(1008, 'WebSocket event rate limit exceeded')
                    return
                }
                let event: { type?: unknown }
                try {
                    event = JSON.parse(raw.toString()) as { type?: unknown }
                } catch {
                    socket.send(JSON.stringify({ type: 'presence', threadId: chatId, payload: { error: 'Invalid chat event.' } }))
                    return
                }
                if (event.type !== 'ping' && event.type !== 'read') return
                if (authChecksInFlight >= 5) {
                    socket.close(1008, 'Too many concurrent chat events')
                    return
                }
                authChecksInFlight += 1
                void (async () => {
                    let allowed: boolean
                    try {
                        allowed = await allowWebSocketUserEvent(rateLimitIdentifier.value)
                    } catch {
                        unsubscribe?.()
                        if (socket.readyState === 1) socket.close(1013, 'Rate limiting unavailable')
                        return
                    }
                    if (!allowed) {
                        unsubscribe?.()
                        if (socket.readyState === 1) socket.close(1008, 'WebSocket event rate limit exceeded')
                        return
                    }
                    const currentUser = await assertLiveAccess()
                    if (event.type === 'ping') sendServiceChatEvent(socket, { type: 'presence', threadId: chatId, payload: { pong: true } })
                    if (event.type === 'read') await markAutoCareChatRead(currentUser, chatId)
                })().catch(() => {
                    unsubscribe?.()
                    if (socket.readyState === 1) socket.close(4403, 'Chat access revoked')
                }).finally(() => { authChecksInFlight -= 1 })
            })
            socket.on('close', () => unsubscribe?.())
            socket.on('error', () => unsubscribe?.())
        } catch {
            socket.close(4401, 'Unauthorized')
        }
    })
    app.get('/v1/autocare-reviews/my', async (request) => getMyAutoCareReviews(await requireAuth(request)))
    app.post('/v1/autocare-reviews', { preHandler: autoCareMutationRateLimit }, async (request) => createAutoCareReview(await requireVerifiedEmail(request), validateBody(createAutoCareReviewSchema, request.body)))
    app.post('/v1/autocare-review-promos/redeem', { preHandler: autoCareMutationRateLimit }, async (request) => redeemAutoCareReviewPromo(await requireVerifiedEmail(request), validateBody(redeemAutoCareReviewPromoSchema, request.body)))
    app.patch('/v1/autocare-reviews/:reviewId', { preHandler: autoCareMutationRateLimit }, async (request) => {
        const user = await requireVerifiedEmail(request)
        const params = validateParams(autoCareReviewOnlyParamsSchema, request.params)
        return updateClientAutoCareReview(user, params.reviewId, validateBody(updateAutoCareReviewSchema, request.body))
    })
    app.get('/v1/service-requests/:requestId', async (request) => {
        const user = await requireFreshMfaForPrivilegedUser(request)
        const requestId = validateParams(autoCareServiceRequestParamsSchema, request.params).requestId
        const accessQuery = validateQuery(autoCareChatEmergencyAccessQuerySchema, request.query)
        const result = await getAutoCareServiceRequest(user, requestId, accessQuery.emergencyReason)
        await recordAuditLog({
            actorId: user.id,
            action: AuditAction.AutoCarePhoneContactViewed,
            targetId: requestId,
            targetType: 'autocare_service_request',
            metadata: {
                accessorRole: user.role,
                ...(user.role === UserRole.SuperAdmin
                    ? { emergencyReason: accessQuery.emergencyReason?.normalize('NFKC').trim() }
                    : {}),
            },
            request,
        })
        return result
    })
    app.get('/v1/service-requests/:requestId/conversation', async (request) => getAutoCareServiceRequestConversation(await requireAuth(request), validateParams(autoCareServiceRequestParamsSchema, request.params).requestId, validateQuery(autoCareServiceConversationQuerySchema, request.query)))
    app.post('/v1/service-requests/:requestId/messages', { preHandler: serviceRequestTransitionRateLimit }, async (request) => createAutoCareServiceMessage(await requireFreshMfaForPrivilegedUser(request, true), validateParams(autoCareServiceRequestParamsSchema, request.params).requestId, { ...validateBody(createAutoCareServiceMessageSchema, request.body), idempotencyKey: getOptionalIdempotencyKey(request.headers) }))
    app.get('/v1/chats/:chatId', async (request) => {
        const user = await requireAuth(request)
        const chatId = validateParams(autoCareChatParamsSchema, request.params).chatId
        const query = validateQuery(autoCareChatConversationQuerySchema.extend({ emergencyReason: autoCareChatEmergencyAccessQuerySchema.shape.emergencyReason }), request.query)
        if (user.role === UserRole.Admin || user.role === UserRole.SuperAdmin) {
            const accessContext = await getAutoCareChatAccessContext(user, chatId, query.emergencyReason)
            await requireExceptionalChatReadStepUp(request, user)
            await recordAuditLog({
                actorId: user.id,
                action: AuditAction.AutoCareEvidenceViewed,
                targetId: chatId,
                targetType: 'autocare_chat_thread',
                metadata: { accessReasonCode: accessContext.accessScope, scope: 'conversation', threadType: accessContext.threadType, requestId: accessContext.requestId, emergencyReason: accessContext.emergencyReason },
                request,
            })
        }
        const pagination = { cursor: query.cursor, beforeCursor: query.beforeCursor, limit: query.limit }
        return getAutoCareChat(user, chatId, pagination)
    })
    app.post('/v1/chats/:chatId/messages', { preHandler: serviceRequestTransitionRateLimit }, async (request) => createAutoCareChatMessage(await requireChatActionUser(request), validateParams(autoCareChatParamsSchema, request.params).chatId, validateBody(createAutoCareServiceMessageSchema, request.body), getOptionalIdempotencyKey(request.headers)))
    app.post('/v1/service-requests/:requestId/read', async (request) => markAutoCareServiceConversationRead(await requireChatActionUser(request, false), validateParams(autoCareServiceRequestParamsSchema, request.params).requestId))
    app.post('/owner/service-requests/:requestId/offers', { preHandler: serviceRequestTransitionRateLimit }, async (request) => createAutoCareServiceOffer(await requireFreshMfaForPrivilegedUser(request, true), validateParams(autoCareServiceRequestParamsSchema, request.params).requestId, validateBody(createAutoCareServiceOfferSchema, request.body)))
    app.post('/v1/service-requests/:requestId/offers/:messageId/decision', { preHandler: serviceRequestTransitionRateLimit }, async (request) => {
        const user = await requireFreshMfaForPrivilegedUser(request, true)
        const params = validateParams(autoCareServiceMessageParamsSchema, request.params)
        return decideAutoCareServiceOffer(user, params.requestId, params.messageId, validateBody(serviceMessageOfferDecisionSchema, request.body).decision)
    })
    app.get('/v1/service-requests/:requestId/ws', { websocket: true, preHandler: autoCareWebSocketConnectionRateLimit }, async (socket, request) => {
        try {
            if (!isAllowedWebSocketOrigin(request)) {
                socket.close(1008, 'Origin not allowed')
                return
            }
            const token = getWebSocketToken(request)
            if (!token) {
                socket.close(4401, 'Unauthorized')
                return
            }
            const authRequest = token
                ? { ...request, headers: { ...request.headers, authorization: `Bearer ${token}` } } as FastifyRequest
                : request
            const user = await requireAuth(authRequest)
            const rateLimitIdentifier = getAuthenticatedUserRateLimitIdentifier(authRequest)
            if (!rateLimitIdentifier) {
                socket.close(4401, 'Unauthorized')
                return
            }
            const requestId = validateParams(autoCareServiceRequestParamsSchema, request.params).requestId
            if (user.role === UserRole.Admin || user.role === UserRole.SuperAdmin) {
                socket.close(1008, 'Use the audited chat review connection.')
                return
            }
            await getAutoCareServiceRequest(user, requestId)
            let unsubscribe: (() => void) | null = null
            const assertLiveAccess = async () => {
                const currentUser = await requireAuth(authRequest)
                await assertAutoCareServiceRequestRealtimeAccess(currentUser, requestId)
                return currentUser
            }
            unsubscribe = subscribeServiceChat(requestId, socket, { authorize: async () => {
                await assertLiveAccess()
                return true
            } })
            sendServiceChatEvent(socket, { type: 'presence', requestId, payload: { connected: true } })
            const allowEvent = createWebSocketEventGuard()
            let authChecksInFlight = 0
            socket.on('message', (raw) => {
                if (getWebSocketPayloadSize(raw) > MAX_WEBSOCKET_MESSAGE_BYTES) {
                    socket.close(1009, 'WebSocket message limit exceeded')
                    return
                }
                if (!allowEvent()) {
                    socket.close(1008, 'WebSocket event rate limit exceeded')
                    return
                }
                let event: { type?: unknown }
                try {
                    event = JSON.parse(raw.toString()) as { type?: unknown }
                } catch {
                    socket.send(JSON.stringify({ type: 'presence', requestId, payload: { error: 'Invalid chat event.' } }))
                    return
                }
                if (event.type !== 'ping' && event.type !== 'read') return
                if (authChecksInFlight >= 5) {
                    socket.close(1008, 'Too many concurrent chat events')
                    return
                }
                authChecksInFlight += 1
                void (async () => {
                    let allowed: boolean
                    try {
                        allowed = await allowWebSocketUserEvent(rateLimitIdentifier.value)
                    } catch {
                        unsubscribe?.()
                        if (socket.readyState === 1) socket.close(1013, 'Rate limiting unavailable')
                        return
                    }
                    if (!allowed) {
                        unsubscribe?.()
                        if (socket.readyState === 1) socket.close(1008, 'WebSocket event rate limit exceeded')
                        return
                    }
                    const currentUser = await assertLiveAccess()
                    if (event.type === 'ping') sendServiceChatEvent(socket, { type: 'presence', requestId, payload: { pong: true } })
                    if (event.type === 'read') await markAutoCareServiceConversationRead(currentUser, requestId)
                })().catch(() => {
                    unsubscribe?.()
                    if (socket.readyState === 1) socket.close(4403, 'Chat access revoked')
                }).finally(() => { authChecksInFlight -= 1 })
            })
            socket.on('close', () => unsubscribe?.())
            socket.on('error', () => unsubscribe?.())
        } catch {
            socket.close(4401, 'Unauthorized')
        }
    })
    app.post('/v1/service-requests/:requestId/attachments', { preHandler: serviceRequestTransitionRateLimit, bodyLimit: 14 * 1024 * 1024 }, async (request) => createAutoCareServiceAttachment(await requireChatActionUser(request), validateParams(autoCareServiceRequestParamsSchema, request.params).requestId, validateBody(createAutoCareServiceAttachmentSchema, request.body)))
    app.get('/v1/service-requests/:requestId/attachments/:attachmentId', async (request, reply) => {
        const user = await requireAuth(request)
        const params = validateParams(autoCareServiceAttachmentParamsSchema, request.params)
        const attachment = await getAutoCareServiceAttachment(user, params.requestId, params.attachmentId)
        await recordAuditLog({
            actorId: user.id,
            action: AuditAction.AutoCareEvidenceViewed,
            targetId: params.attachmentId,
            targetType: 'autocare_service_request_attachment',
            metadata: { requestId: params.requestId, contentType: attachment.contentType },
            request,
        })
        if (attachment.signedUrl) {
            return reply
                .header('cache-control', 'private, no-store')
                .header('content-disposition', 'inline')
                .redirect(attachment.signedUrl)
        }
        return reply
            .header('cache-control', 'private, no-store')
            .header('x-content-type-options', 'nosniff')
            .header('content-disposition', 'inline')
            .header('etag', attachment.checksum ? `"${attachment.checksum}"` : undefined)
            .type(attachment.contentType)
            .send(attachment.content)
    })
    app.post('/v1/service-requests/:requestId/confirm', { preHandler: serviceRequestTransitionRateLimit }, async (request) => confirmAutoCareServiceRequest(await requireFreshMfaForPrivilegedUser(request, true), validateParams(autoCareServiceRequestParamsSchema, request.params).requestId))
    app.post('/v1/service-requests/:requestId/cancel', { preHandler: serviceRequestTransitionRateLimit }, async (request) => cancelAutoCareServiceRequest(await requireFreshMfaForPrivilegedUser(request, true), validateParams(autoCareServiceRequestParamsSchema, request.params).requestId, validateBody(cancelAutoCareServiceRequestSchema, request.body).reason))
    app.post('/v1/service-requests/:requestId/reschedule/decision', { preHandler: serviceRequestTransitionRateLimit }, async (request) => {
        const user = await requireFreshMfaForPrivilegedUser(request, true)
        const params = validateParams(autoCareServiceRequestParamsSchema, request.params)
        const body = validateBody(decideAutoCareRescheduleSchema, request.body)
        return decideAutoCareServiceReschedule(user, params.requestId, body.rescheduleId, body.decision, body.reason)
    })
    app.post('/v1/service-requests/:requestId/quote/accept', { preHandler: serviceRequestTransitionRateLimit }, async (request) => {
        const user = await requireFreshMfaForPrivilegedUser(request, true)
        const requestId = validateParams(autoCareServiceRequestParamsSchema, request.params).requestId
        return acceptAutoCareServiceQuote(user, requestId, validateBody(autoCareQuoteDecisionSchema, request.body))
    })
    app.post('/v1/service-requests/:requestId/quote/decline', { preHandler: serviceRequestTransitionRateLimit }, async (request) => {
        const user = await requireFreshMfaForPrivilegedUser(request, true)
        const requestId = validateParams(autoCareServiceRequestParamsSchema, request.params).requestId
        return declineAutoCareServiceQuote(user, requestId, validateBody(autoCareQuoteDecisionSchema, request.body))
    })
    app.get('/owner/service-requests', async (request, reply) => {
        const user = await requireFreshMfaForPrivilegedUser(request)
        const query = validateQuery(autoCareServiceRequestListQuerySchema, request.query)
        const paged = query.cursor !== undefined || query.limit !== undefined
        const page = await getOwnerAutoCareServiceRequestPage(user, paged ? query : { limit: 100 })
        await recordAuditLog({ actorId: user.id, action: AuditAction.AutoCarePhoneContactViewed, targetType: 'autocare_service_requests', metadata: { accessorRole: user.role, itemCount: page.items.length }, request })
        if (paged) return page
        reply.header('X-Next-Cursor', page.nextCursor ?? '')
        return page.items
    })
    app.get('/owner/broadcast-requests', async (request) => getOwnerAutoCareBroadcastRequests(await requireFreshMfaForPrivilegedUser(request)))
    app.post('/owner/broadcast-requests/:broadcastId/offers', { preHandler: serviceRequestTransitionRateLimit }, async (request) => createAutoCareBroadcastOffer(await requireFreshMfaForPrivilegedUser(request, true), validateParams(autoCareBroadcastParamsSchema, request.params).broadcastId, validateBody(createAutoCareBroadcastOfferSchema, request.body)))
    app.post('/owner/service-requests/:requestId/confirm', { preHandler: serviceRequestTransitionRateLimit }, async (request) => confirmOwnerAutoCareServiceRequest(await requireFreshMfaForPrivilegedUser(request, true), validateParams(autoCareServiceRequestParamsSchema, request.params).requestId))
    app.post('/owner/service-requests/:requestId/quote', { preHandler: serviceRequestTransitionRateLimit }, async (request) => createAutoCareServiceQuote(await requireFreshMfaForPrivilegedUser(request, true), validateParams(autoCareServiceRequestParamsSchema, request.params).requestId, validateBody(createAutoCareServiceQuoteSchema, request.body)))
    app.post('/owner/service-requests/:requestId/reschedule', { preHandler: serviceRequestTransitionRateLimit }, async (request) => requestAutoCareServiceReschedule(await requireFreshMfaForPrivilegedUser(request, true), validateParams(autoCareServiceRequestParamsSchema, request.params).requestId, validateBody(createAutoCareRescheduleSchema, request.body)))
    app.post('/owner/service-requests/:requestId/no-show', { preHandler: serviceRequestTransitionRateLimit }, async (request) => markAutoCareServiceRequestNoShow(await requireFreshMfaForPrivilegedUser(request, true), validateParams(autoCareServiceRequestParamsSchema, request.params).requestId, validateBody(markAutoCareNoShowSchema, request.body).reason))
    app.post('/owner/service-requests/:requestId/complete', { preHandler: serviceRequestTransitionRateLimit }, async (request) => completeAutoCareServiceRequest(await requireFreshMfaForPrivilegedUser(request, true), validateParams(autoCareServiceRequestParamsSchema, request.params).requestId, validateBody(completeAutoCareServiceRequestSchema, request.body).note))
}
