// =============================================================================
// Response types (from API serializer schemas)
// =============================================================================

export type CommercialTier = 'unsubscribed' | 'free' | 'starter' | 'pro' | 'growth' | 'scale' | 'ultra' | 'enterprise';

export interface AccountAccess {
  source: 'owner' | 'membership' | 'platform_admin' | 'delegated' | 'management_credential' | 'api_key' | 'shopify';
  delegated: boolean;
  managerAccountId?: number;
  managerAccountName?: string | null;
  managementGrantId?: number;
  permissionSet?: 'operator_v1';
  credentialType?: 'management';
}

export interface AccountBrandAllowance {
  used: number;
  limit: number;
  remaining: number | null;
  unlimited: boolean;
  canCreate: boolean;
}

export interface AccountDomainAllowance {
  used: number;
  limit: number | null;
  remaining: number | null;
  unlimited: boolean;
  canAdd: boolean;
}

export interface AccountResourceUsage {
  used: number;
  allowance: number | null;
  remaining: number | null;
  overageRate: number;
  mode: 'budget' | 'monthly' | 'unlimited';
  budget: number | null;
  budgetUsed: number;
}

export interface AccountBilling {
  accessPolicy: 'free_allowed' | 'paid_required' | null;
  brands: AccountBrandAllowance;
  domains?: AccountDomainAllowance;
  funding: Record<string, unknown>;
  providerRoute: Record<string, unknown>;
  planName?: string | null;
  plan?: Record<string, unknown> | null;
  spendCapMonthlyCents?: number | null;
  comped?: boolean;
  overage?: Record<string, unknown>;
  resources?: {
    email: AccountResourceUsage;
    sms: AccountResourceUsage;
    ai: AccountResourceUsage;
  };
  entitlements?: Record<string, unknown>;
  lifetime?: {
    emailSent: number;
    smsSent: number;
    aiUsed: number;
  };
}

export interface AccountTeamSummary {
  seatLimit: number;
  seatCount: number;
  memberCount: number;
  inviteCount: number;
  currentRole: 'member' | 'admin' | 'owner' | null;
  canManageTeam: boolean;
}

export interface Account {
  id: number;
  name: string | null;
  avatar: string | null;
  banner: string | null;
  commercialTier: CommercialTier;
  safeModeEnabled: boolean;
  access: AccountAccess | null;
  billing?: AccountBilling;
  team?: AccountTeamSummary;
  createdAt: string;
  updatedAt: string;
}

export interface BrandLink {
  url?: string;
  icon?: string;
  title?: string;
}

export interface BrandByoRouting {
  mismatch: boolean;
  provider: string | null;
  bypassingDomains: string[];
  message: string | null;
}

export interface Brand {
  id: number;
  sid: string;
  accountId: number;
  brandColor: string | null;
  textColor: string | null;
  bgColor: string | null;
  fontHeading: string | null;
  fontBody: string | null;
  headingSize: number | null;
  bodySize: number | null;
  radius: number | null;
  spacingDensity: 'compact' | 'normal' | 'spacious' | null;
  companyDescription: string | null;
  defaultHeader: Record<string, unknown> | null;
  defaultFooter: Record<string, unknown> | null;
  defaultTheme: Record<string, unknown> | null;
  physicalAddress: string | null;
  companyName: string | null;
  sourceUrl: string | null;
  lastScrapedAt: string | null;
  links: BrandLink[] | null;
  logo: string | null;
  complete: boolean;
  emailFromName: string | null;
  emailFromEmail: string | null;
  emailReplyTo: string | null;
  emailViewOnline: boolean;
  /** When false, this brand's emails carry no open-tracking pixel. */
  emailTrackOpens: boolean;
  /** When false, this brand's links are not rewritten for click tracking. */
  emailTrackClicks: boolean;
  /** When true (the default), campaign and flow links to the brand's own domains carry UTM tags. */
  emailUtmTagging: boolean;
  /** utm_source on tagged links. Default `nitrosend`. */
  emailUtmSource: string;
  /** utm_medium on tagged links. Default `email`. */
  emailUtmMedium: string;
  /** The brand's own list of tagged domains, or null for the automatic list. */
  emailUtmDomains: string[] | null;
  /** The domains whose links get UTM tags now (read-only). */
  emailUtmEffectiveDomains: string[];
  fromEmailDomainStatus: 'blank' | 'verified' | 'unverified';
  effectiveFromEmail: string | null;
  effectiveReplyTo: string | null;
  effectiveSendingDomain: string | null;
  effectiveSourceEmail: string | null;
  /** Why effectiveFromEmail differs from emailFromEmail, and what to do, or null (read-only). */
  effectiveFromEmailNote: string | null;
  /**
   * Update responses only (read-only). After a sender change: which live and paused flows
   * move to the new sender, which keep the old one for now, and which have emails that keep
   * their own saved From. Null when none do.
   */
  senderFlowsNote?: string | null;
  senderConfigured: boolean;
  testEmailRecipients: string[];
  brandDocument: string | null;
  onboardingState: Record<string, unknown>;
  onboarding: {
    steps: Record<string, unknown>;
    progress: { completed: number; total: number };
  };
  domainVerified: boolean;
  canSend: boolean;
  byoRouting: BrandByoRouting;
  brandSubdomain: BrandSubdomain | null;
  subscribedContactsCount: number;
  logoUrl: string | null;
  screenshotUrl: string | null;
  capabilities: Record<string, unknown>;
  smsProvisioned: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface BrandSubdomain {
  namespaceStatus: 'unreserved' | 'active' | 'replacement_pending' | 'retiring' | 'retired';
  status:
    | 'brand_identity_required'
    | 'brand_identity_review_required'
    | 'namespace_reservation_required'
    | 'not_materialized'
    | 'root_unavailable'
    | 'ready'
    | 'unavailable';
  ready: boolean;
  selected?: boolean;
  preparationRequired: boolean;
  fromEmail?: string;
  fqdn?: string;
  apex?: string;
  localPart?: string;
  localPartEditable?: boolean;
  fqdnChangeable: boolean;
  /** Company-derived candidate offered while the brand has no namespace; absent once reserved. */
  suggestedSubdomain?: string;
}

export interface PrepareBrandSubdomainRequest {
  /** Chosen subdomain label under the hosted apex; ignored once the brand owns a namespace. */
  subdomain?: string;
  /** Sender local part (defaults to `hello`). */
  localPart?: string;
}

export interface RenameHostedSenderRequest {
  subdomain: string;
  /** Current brandSubdomain.fqdn; prevents a stale request replacing another change. */
  expectedFqdn: string;
}

export interface BrandSubdomainPreparationResponse {
  status: 'ready' | 'unavailable';
  brandSubdomain: BrandSubdomain;
}

export interface HostedSenderAvailability {
  subdomain: string;
  fqdn: string | null;
  available: boolean;
  reason: 'taken' | 'unsafe' | 'reserved' | 'local_part_invalid' | null;
  localPart: string | null;
  fromEmail: string | null;
}

export interface AudienceReachFit {
  planId: number;
  slug: string;
  name: string;
  tierGroup: string;
  /** Recipients per 24 hours at the account's sending standing; null when unlimited. */
  dailyCap: number | null;
  /** Emails available within the month (what remains now, or a candidate's first month); null when unlimited. */
  capacity: number | null;
  /** Days until everyone has been reached once; null when the month cannot hold the send. */
  daysToReach: number | null;
  covers: boolean;
}

export interface AudienceReach {
  audience: number;
  cohort: string;
  current: AudienceReachFit | null;
  recommended: AudienceReachFit | null;
  covered: boolean;
  /** The one sentence every surface shows; null when covered. */
  summary: string | null;
}

export interface Contact {
  id: number;
  brandId: number;
  uuid: string;
  firstName: string | null;
  lastName: string | null;
  source: string | null;
  countryCode: string | null;
  data: Record<string, unknown>;
  subscribedPhone: boolean;
  subscribedEmail: boolean;
  listIds: number[];
  lastInteractedAt: string | null;
  channels: Channel[];
  createdAt: string;
  updatedAt: string;
}

export interface Channel {
  id: number;
  kind: 'email' | 'phone';
  value: string;
  subscribed: boolean;
  verified: boolean;
  sentCount: number;
  failCount: number;
  optInAt: string | null;
  optOutAt: string | null;
  data: Record<string, unknown>;
  contactId: number;
  createdAt: string;
  updatedAt: string;
}

export interface Campaign {
  id: number;
  accountId: number;
  brandId: number;
  status: 'draft' | 'scheduled' | 'live' | 'paused' | 'completed' | 'cancelled' | 'archived';
  approvalState: 'pending_review' | 'approved' | 'rejected';
  channel: 'email' | 'sms';
  name: string | null;
  data: Record<string, unknown>;
  scheduledAt: string | null;
  sentCount: number;
  editable: boolean;
  trigger: FlowTrigger;
  template: Template;
  templates: Template[];
  /** Present when the current send is a test of subject lines. */
  experiment?: CampaignExperiment;
  createdAt: string;
  updatedAt: string;
}

export interface Flow {
  id: number;
  accountId: number;
  brandId: number;
  status: 'draft' | 'live' | 'paused' | 'archived' | 'cancelled';
  approvalState: 'pending_review' | 'approved' | 'rejected';
  name: string | null;
  goal: string | null;
  trigger: Record<string, unknown>;
  steps: Record<string, unknown>[];
  sentCount: number;
  templates: Template[];
  createdAt: string;
  updatedAt: string;
}

/** A window of send dates for a flow's analytics; omit it for all time. */
export type FlowAnalyticsSince = 'today' | '7d' | '30d' | '3m';

export interface FlowAnalytics {
  /** Series bucket size: `hour` for today, `month` for all time, otherwise `day`. */
  interval: 'hour' | 'day' | 'month';
  summary: EngagementBucket;
  /** One entry per interval of the window, zero-filled. Entries add up to `summary`. */
  series: (EngagementBucket & { bucketStart: string })[];
  /** Whether the flow has a counted email, outside the window too. */
  hasSends: boolean;
  /**
   * One entry per email step of the flow, in flow order, then one `removed`
   * entry when emails of steps no longer in the flow were sent in the window.
   * Entries add up to `summary`.
   */
  steps: FlowAnalyticsStep[];
}

export interface FlowAnalyticsStep extends EngagementBucket {
  /** The step's id; null on the removed entry. */
  actionId: number | null;
  /** The step email's subject, else the step's name; null on the removed entry. */
  name: string | null;
  /** True only on the entry for emails of removed steps or sent without a recorded step. */
  removed?: boolean;
}

export interface Template {
  id: number;
  name: string | null;
  flowId: number | null;
  actionId: number | null;
  /** The persisted version: pass it back as an update's ifVersion or a send's templateIfVersion. */
  version: number;
  subject: string | null;
  body: string | null;
  preheader: string | null;
  fromName: string | null;
  fromEmail: string | null;
  replyTo: string | null;
  design: Record<string, unknown> | null;
  variables: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface TemplateSummary {
  id: number;
  name: string | null;
  subject: string | null;
  preheader: string | null;
  flowId: number | null;
  sectionCount: number;
  sectionTypes: string[];
  createdAt: string;
  updatedAt: string;
}

export interface FlowTrigger {
  id: number;
  flowId: number;
  audienceType: CampaignAudienceType | null;
  segmentId: number | null;
  resourceType: string | null;
  resourceId: number | null;
  name: string | null;
  event: string;
  data: Record<string, unknown>;
  contactListId: number | null;
  contactListIds: number[];
  triggeredCount: number;
  lastTriggeredAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export type CampaignAudienceType = 'lists' | 'segment' | 'all_contacts';

export interface CampaignTriggerAttributes {
  event?: string;
  audience_type?: CampaignAudienceType | null;
  contact_list_id?: number | null;
  contact_list_ids?: number[];
  segment_id?: number | null;
  data?: Record<string, unknown>;
}

export interface Segment {
  id: number;
  accountId: number;
  brandId: number;
  name: string | null;
  filters: Record<string, unknown>[];
  createdAt: string;
  updatedAt: string;
}

export type SenderAuthorizationReason =
  | 'missing_sender_domain'
  | 'sandbox_domain'
  | 'exact_inbox'
  | 'shared_domain_requires_exact_inbox'
  | 'shared_domain_not_verified'
  | 'platform_domain'
  | 'sender_domain_not_authorized'
  | 'sending_domain'
  | 'unaligned_apex_supported'
  | 'author_identity_not_verified'
  | 'author_domain_unaligned'
  | 'author_domain'
  | 'sender_domain_mismatch';

export interface Domain {
  id: number;
  brandId: number;
  name: string;
  provider: string;
  status: 'pending' | 'verified';
  subdomainSharingAvailable?: boolean;
  sharedSubdomain?: { active: boolean; parentDomain: string | null; message: string | null };
  outstanding?: { code: 'dns_records' | 'provider_confirmation' | 'domain_review' | 'domain_permission';
    actionRequired: boolean; items: { domain: string; check: string }[]; message: string; nextCheckAt: string | null } | null;
  defaultFromDomain?: string;
  senderAuthorizationReason?: SenderAuthorizationReason;
  dnsSetupStatus?: 'unchecked' | 'incomplete' | 'ready' | 'verified';
  inboundSetup?: {
    method: 'none' | 'provider_forwarding' | 'mx';
    status: 'not_configured' | 'pending' | 'active' | 'attention';
    requiresInboxSelection?: boolean;
    inbox?: { id: number; address: string; displayName?: string | null; status: string } | null;
    providerForwarding?: {
      provider: string;
      forwardingAddress: string;
      probeSentAt?: string | null;
      verifiedAt?: string | null;
      unverifiedDelivery?: { receivedAt: string; message: string };
    } | null;
  };
  dnsRecords: Record<string, unknown>[] | null;
  verifiedAt: string | null;
  createdAt: string;
}

export interface SharedSubdomain {
  id: number;
  name: string;
  sendingDomainId: number;
  sendingDomainName: string;
  accountId: number;
  accountName: string;
  brandId: number;
  brandSid: string;
  brandName: string;
  active: boolean;
  revokedAt: string | null;
  dnsVerified: boolean;
}

export interface SubdomainSharingSummary {
  parent: { id: number; name: string };
  destinations: { accountId: number; accountName: string; brandId: number; brandSid: string; brandName: string }[];
  destinationsTruncated: boolean;
  subdomains: SharedSubdomain[];
  pagination: { page: number; totalPages: number; totalCount: number };
}

export interface Inbox {
  id: number;
  accountId: number;
  brandId: number;
  domainId: number;
  address: string;
  localPart: string;
  displayName: string | null;
  status: 'active' | 'disabled' | 'archived';
  replyAvailable: boolean;
  hosted: boolean;
  senderAddressEditable: boolean;
  sendingAddresses: string[];
  storage: Record<string, unknown>;
  retention: { days?: number };
  coexistence?: { available: boolean; selected: boolean; enabled: boolean; included: boolean; capacity: number };
  createdAt: string;
  updatedAt: string;
}

export interface InboxCreate {
  domainId: number;
  localPart: string;
  displayName?: string | null;
  forwardingProvider?: 'google_workspace' | 'microsoft_365' | 'zoho' | 'other';
}

export interface InboxUpdate {
  displayName?: string | null;
  status?: 'active' | 'archived';
  /** Onward copy to the existing provider, only for a verified Nitrosend MX setup. */
  coexistenceEnabled?: boolean;
}

export interface InboxCapacity {
  inboxes: {
    used: number;
    included: number | null;
    grandfathered: number;
    purchased: number;
    limit: number | null;
    creationLimit: number | null;
    remaining: number | null;
    overLimit: boolean;
  };
  domains: { used: number; limit: number | null; remaining: number | null; unlimited: boolean; canAdd: boolean };
  availableDomains: { id: number; name: string; receivingMethod: string; hosted: boolean }[];
  forwardingProviders: { key: string; label: string; guidance: string }[];
  offer: {
    planId: number;
    quantity: number;
    unitAmountCents: number;
    recurringTotalCents: number;
    currency: string;
    interval: string;
    available: boolean;
    manageUrl: string | null;
  } | null;
  subscription: {
    quantity: number;
    scheduledQuantity: number | null;
    changeAt: string | null;
    paidThroughAt: string | null;
    active: boolean;
    cancelAtPeriodEnd: boolean;
  } | null;
}

export interface Event {
  id: number;
  event: string;
  amount: number | null;
  data: Record<string, unknown>;
  resourceUid: string | null;
  resourceName: string | null;
  resourceUrl: string | null;
  idempotencyKey: string | null;
  test: boolean;
  ip: string | null;
  userAgent: string | null;
  browser: string | null;
  os: string | null;
  deviceType: string | null;
  referrer: string | null;
  utmSource: string | null;
  utmMedium: string | null;
  utmTerm: string | null;
  utmContent: string | null;
  utmCampaign: string | null;
  chainDepth: number;
  generated: boolean;
  contactId: number;
  accountId: number;
  createdAt: string;
  updatedAt: string;
}

export interface ContactList {
  id: number;
  brandId: number;
  name: string;
  contactsCount: number;
  segmentId: number | null;
  stale: boolean;
  lastPopulatedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Message {
  id: number;
  brandId: number;
  channel: 'email' | 'sms';
  to: string;
  /** Full normalized email envelope; returned only for email. */
  recipients?: { to: string[]; cc: string[]; bcc: string[] };
  subject: string | null;
  status: 'queued' | 'sent' | 'failed';
  providerId: string | null;
  /** Actual email Message-ID after provider acceptance; null until available. */
  rfcMessageId: string | null;
  flowId: number | null;
  sourceType: 'campaign' | 'flow' | 'test' | null;
  sourceName: string | null;
  statusReasonCode: string | null;
  statusReason: string | null;
  statusReasonCategory: 'content_review' | 'account' | 'internal' | 'recipient' | 'provider' | 'rate_limit' | 'delivery' | null;
  failureCode: string | null;
  failureReason: string | null;
  failureCategory: 'content_review' | 'account' | 'internal' | 'recipient' | 'provider' | 'delivery' | null;
  sentAt: string | null;
  createdAt: string;
}

export interface Suppression {
  id: number;
  email: string;
  reason: 'hard_bounce' | 'soft_bounce' | 'complaint' | 'manual' | 'admin' | 'unsubscribe' | 'verification' | 'marketing_withheld';
  scope: 'account_scoped' | 'brand_scoped';
  brandId: number | null;
  active: boolean;
  contactId: number | null;
  sourceProvider: string | null;
  sourceEventId: string | null;
  providerDiagnostic: string | null;
  bounceType: 'hard' | 'soft' | null;
  bounceSubtype: string | null;
  complaintFeedbackType: string | null;
  eventOccurredAt: string | null;
  expiresAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export type WebhookEventType =
  | 'email.sent'
  | 'email.delivered'
  | 'email.bounced'
  | 'email.complained'
  | 'email.opened'
  | 'email.clicked'
  | 'email.failed'
  | 'email.received';

export interface Webhook {
  id: number;
  url: string;
  events: WebhookEventType[];
  /** The Inbox scope for email.received. Null receives all eligible inbound email. */
  inboxId: number | null;
  enabled: boolean;
  /** `failing` while deliveries fail; an endpoint failing for 3 days is turned off. */
  status: 'active' | 'failing' | 'disabled';
  failingSince: string | null;
  /** Standard Webhooks signing secret (`whsec_…`). Masked unless revealed. */
  secret: string;
  lastDelivery: {
    id: number;
    eventType: WebhookEventType;
    status: WebhookDelivery['status'];
    attempts: number;
    lastResponseStatus: number | null;
    updatedAt: string;
  } | null;
  createdAt: string;
  updatedAt: string;
}

export interface WebhookCreateParams {
  /** HTTPS URL that resolves only to public addresses. */
  url: string;
  events: WebhookEventType[];
  /** Only queue email.received deliveries for this Inbox in the current Brand. */
  inboxId?: number | null;
}

export interface WebhookUpdateParams {
  url?: string;
  events?: WebhookEventType[];
  /** Change the Inbox scope for email.received, or clear it with null. */
  inboxId?: number | null;
  /** Turning a webhook off fails the deliveries it still owed. */
  enabled?: boolean;
}

/**
 * The JSON body Nitrosend POSTs to a webhook, exactly as received (its keys
 * are not camel-cased). Delivery events describe one of the brand's sends;
 * `email.received` carries mail that reached a brand inbox and, when it
 * answers a send, identifies that send the same way.
 */
export interface WebhookEvent {
  type: WebhookEventType;
  timestamp: string;
  data: {
    /** The id `messages.send` returned; null on test events. On `email.received`, the send it answers, or null. */
    message_id: number | null;
    /** The recipient; on `email.received`, the inbox address. */
    to: string;
    subject: string | null;
    /** The Idempotency-Key the message was sent with, when one was sent. */
    idempotency_key?: string;
    tags: Record<string, string>;
    /** Present and true on test events. */
    test?: true;
    /** email.sent */
    sent_at?: string;
    /** email.bounced */
    bounce?: { type: 'hard' | 'soft'; subtype: string | null };
    /** email.complained */
    complaint?: { feedback_type: string | null };
    /** email.clicked */
    url?: string;
    /** email.failed */
    failure?: { code: string; reason: string; category: string };
    /** email.received: the sender. */
    from?: string;
    /** email.received: plain-text body, at most 64 KiB. */
    text?: string | null;
    /** email.received: HTML body, at most 64 KiB. */
    html?: string | null;
    /** email.received: true when either body was cut to 64 KiB. */
    truncated?: boolean;
    /** email.received: true for automatic replies such as out-of-office notices. */
    auto_submitted?: boolean;
    /** email.received: recorded files, including unavailable ones. Check downloadable before fetching. */
    attachments?: {
      id: number;
      filename: string;
      content_type: string;
      size: number;
      /** True only for a clean scan verdict; this does not prove the bytes are stored. */
      scanned: boolean;
      /** Optional for deliveries queued before attachment availability was added. */
      scan_status?: 'pending' | 'clean' | 'infected' | 'failed' | 'not_scanned';
      downloadable?: boolean;
      /** Fetch with `acknowledge_unscanned=true` only when this is true. */
      download_requires_confirmation?: boolean;
      /** Present when unavailable; unknown reasons must also be treated as unavailable. */
      availability_reason?: string;
    }[];
    /** email.received: files omitted from the list by attachment limits; absent when none were omitted. */
    attachments_omitted?: number;
    /** email.received; null on test events. */
    conversation_id?: number | null;
    /** email.received; null on test events. */
    conversation_message_id?: number | null;
  };
}

export interface WebhookDelivery {
  id: number;
  /** Sent as `webhook-id` (`evt_<eventId>`), stable across retries. */
  eventId: string;
  eventType: WebhookEventType;
  status: 'pending' | 'delivered' | 'failed';
  attempts: number;
  lastResponseStatus: number | null;
  lastError: string | null;
  nextAttemptAt: string;
  payload: WebhookEvent;
  createdAt: string;
  updatedAt: string;
}

/** How an import stands against the account's standing row limit. */
export interface ImportGuardrail {
  tier: 'auto' | 'contact_us';
  status: 'ok' | 'contact_sales';
  /** The account standing the limit derives from. */
  standing: string;
  /** Row ceiling for the standing; null means no row ceiling. */
  maxRows: number | null;
}

/** Import limits for the account, derived from its deliverability standing. */
export interface ImportPolicy {
  standing: string;
  maxRows: number | null;
  maxFileSizeBytes: number;
  maxFileSizeMb: number;
  maxActiveImports: number;
  createRateLimitPerMinute: number;
  directUploadRateLimitPerMinute: number;
  writeModes: Array<'real' | 'shadow' | 'dry_run'>;
}

export interface ImportSpec {
  resource: 'contacts';
  parser: 'default';
  ui: Record<string, unknown>;
  requiredRules: Record<string, unknown>;
  fields: Record<string, unknown>[];
  guardrails: ImportPolicy;
  sources?: ImportSource[];
}

export interface ImportSource {
  id: string;
  moveOnce: boolean;
  keepInSync: boolean;
  export: boolean;
  categories: string[];
  integration?: { id: number };
  recentImport?: { id: number; status: ProviderImport['status'] };
}

export interface ProviderImport {
  id: number;
  provider: string;
  sourceKind: 'provider';
  resource: 'contacts';
  status: Import['status'] | 'awaiting_connection' | 'awaiting_scope' | 'preparing' | 'ready_for_review';
  reviewUrl: string;
  statusUrl: string;
  workspace?: { label: string };
  destination: { name: string };
  preview?: {
    revision: string;
    checkedAt: string;
    counts: Record<string, number>;
  };
  result: {
    totalRows: number | null;
    successRows: number | null;
    failedRows: number | null;
    assignedLists: Array<{ id: number; name: string }>;
    emailRows: (NonNullable<Import['emailRows']> & { unknown: number }) | null;
    progress: Import['progress'];
  };
  nextAction: string;
  errorCode?: string;
}

export interface Import {
  id: number;
  resource: 'contacts';
  parser: 'default';
  status: 'pending' | 'processing' | 'failed' | 'canceled' | 'complete' | 'contact_us';
  totalRows: number | null;
  successRows: number | null;
  failedRows: number | null;
  warningRows: number;
  emailRows: { subscribed: number; unsubscribed: number; blocked: number } | null;
  rowCounters: { totalRows: number; processedRows: number; successRows: number; failedRows: number; warningRows: number; remainingRows: number; estimatedTotalRows: number | null };
  progress: { status: 'pending' | 'running' | 'complete' | 'failed'; pct: number | null; stages: Array<{ key: string; label: string; count: number; state: 'done' | 'active' | 'pending' | 'failed' }> };
  importErrors: unknown[][];
  importWarnings: unknown[][];
  columns: Record<string, unknown> | null;
  options: Record<string, unknown> | null;
  assignedListIds: number[];
  assignedLists: Array<{ id: number; name: string }>;
  guardrail: ImportGuardrail;
  startedAt: string | null;
  endedAt: string | null;
  createdAt: string;
}

export interface DirectUploadCreate {
  purpose?: 'import' | 'image' | 'media_asset';
  blob: {
    filename: string;
    byteSize: number;
    checksum: string;
    contentType?: string;
    metadata?: Record<string, unknown>;
  };
}

export interface DirectUpload {
  signedId: string;
  filename?: string;
  byteSize?: number;
  contentType?: string | null;
  directUpload: {
    url: string;
    headers?: Record<string, string>;
  };
}

export interface ImageAsset {
  mediaKind: 'image';
  mediaUrl: string;
  imageUrl: string;
  signedId: string;
  filename: string;
  contentType: string;
  byteSize: number;
  width: number | null;
  height: number | null;
}

// =============================================================================
// Request types (from controller strong params)
// =============================================================================

export interface UpdateAccount {
  name?: string;
  avatar?: string;
  banner?: string;
  safeModeEnabled?: boolean;
}

export interface CreateBrand {
  name?: string;
  companyName?: string;
  brandColor?: string;
  textColor?: string;
  bgColor?: string;
  fontHeading?: string;
  fontBody?: string;
  headingSize?: number;
  bodySize?: number;
  radius?: number;
  spacingDensity?: 'compact' | 'normal' | 'spacious';
  companyDescription?: string;
  physicalAddress?: string;
  logo?: string;
  brandDocument?: string;
  emailFromName?: string;
  emailFromEmail?: string;
  emailReplyTo?: string;
  emailViewOnline?: boolean;
  emailTrackOpens?: boolean;
  emailTrackClicks?: boolean;
  emailUtmTagging?: boolean;
  emailUtmSource?: string;
  emailUtmMedium?: string;
  /** Null switches back to the automatic list (website and verified sending domains). */
  emailUtmDomains?: string[] | null;
  testEmailRecipients?: string[];
  links?: BrandLink[];
  defaultHeader?: Record<string, unknown>;
  defaultFooter?: Record<string, unknown>;
  defaultTheme?: Record<string, unknown>;
}

export interface CreateContact {
  firstName?: string;
  lastName?: string;
  source?: string;
  countryCode?: string;
  listIds?: number[];
  email?: string;
  phone?: string;
  /** Omit to preserve existing consent. True opts in; false opts out. Suppression still applies. */
  optIn?: boolean | null;
  data?: Record<string, unknown>;
}

export type UpdateContact = CreateContact;

export interface CreateCampaign {
  name?: string;
  channel?: 'email' | 'sms';
}

export interface UpdateCampaign {
  name?: string;
  status?: string;
  channel?: 'email' | 'sms';
  scheduledAt?: string;
  triggerAttributes?: CampaignTriggerAttributes;
  templateAttributes?: Record<string, unknown>;
}

/**
 * A send names the exact draft it approves, so a stale caller cannot send a
 * newer one: the campaign's updatedAt and its template's version, as read.
 */
export interface SendCampaign {
  expectedCampaignUpdatedAt: string;
  templateIfVersion: number;
  /** Future delivery time (RFC 3339); omit to send now. */
  deliverAt?: string;
  /** Required when the persisted audience is all_contacts. */
  confirmSendToAll?: boolean;
  /**
   * Other subject lines to test against the campaign's own (version A, never
   * listed). Two versions need 1,000 recipients, three 2,500, five 5,000, six 20,000.
   */
  versions?: CampaignVersionInput[];
  /** Send the versions to a test part of the list, then the winner to the rest. Omit to split everyone. */
  winner?: CampaignWinnerInput;
}

export interface CampaignVersionInput {
  subject: string;
  /** From a suggested line in the campaign's readiness `versions.lines`. */
  generationEventId?: number;
  candidateLocator?: string;
}

export interface CampaignWinnerInput {
  /** Whole percent of the list in the test, from the minimum for the number of lines up to 95. */
  testSharePercent: number;
  waitHours?: 2 | 4 | 8 | 24;
  measure?: 'opens' | 'clicks';
}

/** The test on a campaign's current send. Rates and the verdict appear once decided. */
export interface CampaignExperiment {
  id: number;
  recipients?: number;
  mode: 'split' | 'winner';
  state: 'running' | 'awaiting_winner' | 'sending_winner' | 'complete' | 'stopped';
  measure: 'opens' | 'clicks';
  stopReason?: string;
  testSharePercent?: number;
  waitHours?: number;
  decideAt?: string;
  decidedAt?: string;
  winnerSent?: number;
  versions: {
    key: number;
    letter: string;
    subject: string;
    own: boolean;
    writer: 'owner' | 'ai';
    approach: string;
    sent: number;
    openRate?: number | null;
    clickRate?: number | null;
    /** People who unsubscribed after this version was sent, by the horizon, over sent. */
    unsubscribeRate?: number | null;
  }[];
  verdict?: { rule: string; reason: string; winnerKey: number | null; chosenKey: number | null };
}

export interface SubjectVersionRequest {
  status: 'none' | 'writing' | 'ready' | 'unavailable';
  reason?: string;
}

/** Engagement of a set of accepted, non-test emails. Rates are 0-1, null without a denominator. */
export interface EngagementBucket {
  /** Emails the provider accepted. */
  sent: number;
  delivered: number;
  bounced: number;
  /** `sent - bounced`: the open and click rate denominator. */
  nonBounced?: number;
  /** Neither confirmed delivered nor bounced. */
  unconfirmed?: number;
  /** Emails opened at least once. */
  opens: number;
  totalOpens: number;
  /** Emails clicked at least once. */
  clicks: number;
  totalClicks: number;
  forwards: number;
  deliveredRate: number | null;
  openRate: number | null;
  clickRate: number | null;
  bounceRate: number | null;
}

/** A campaign's lifetime email engagement, with its attributed unsubscribes and recorded complaints. */
export interface CampaignAnalyticsSummary extends EngagementBucket {
  /** Null when some of the campaign's emails predate unsubscribe attribution (see `unsubscribesCountedSince`). */
  unsubscribes: number | null;
  unsubscribeRate: number | null;
  complaints: number;
  /**
   * `complaints / sent`: recorded complaints over counted emails sent, rounded
   * to 4 decimal places and not capped. Null when nothing was sent or while
   * `pending`.
   */
  complaintRate: number | null;
  /** Set only when `unsubscribes` is null: attribution starts at this time. */
  unsubscribesCountedSince?: string;
}

export interface CampaignAnalytics {
  /** Whether the campaign has a counted email. */
  hasSends: boolean;
  /**
   * True while some of the campaign's emails are waiting for their first count
   * (usually during or just after a send). The summary is then placeholders
   * (counts 0, rates null), not totals: read again shortly.
   */
  pending: boolean;
  summary: CampaignAnalyticsSummary;
  /** Series bucket size. */
  interval: 'hour';
  /**
   * Recorded opens and clicks for each UTC hour of the first 48 hours from the
   * hour of the campaign's first counted email, up to the current hour,
   * zero-filled. Recorded counts, so the series is not expected to add up to
   * the summary. Empty when `hasSends` is false, including while `pending`.
   */
  series: CampaignAnalyticsBucket[];
}

/** One UTC hour of a campaign's first 48 hours. */
export interface CampaignAnalyticsBucket {
  bucketStart: string;
  /** Opens recorded in this hour. A tracking-pixel open and a provider callback can both record one for the same email. */
  opens: number;
  /** Link clicks recorded in this hour. */
  totalClicks: number;
}

export interface CreateFlow {
  name?: string;
  status?: string;
  trigger?: Record<string, unknown>;
  steps?: Record<string, unknown>[];
  /** Generated per call when omitted. Reuse a key only to retry the same create. */
  idempotencyKey?: string;
}

/** Authored flow fields use snake_case within the graph. Existing custom fields remain supported. */
export interface FlowEventTriggerInput extends Record<string, unknown> {
  event: string;
  exit_events?: string[];
  stop_on_reply?: boolean;
  reply_source?: ReplySource;
}

export type ReplySource = { type: 'any' } | { type: 'flow' | 'campaign' | 'message'; id: number };

export interface FlowReplyStepInput extends Record<string, unknown> {
  type: 'reply';
  action_name?: string;
  body: string;
  reply_all?: boolean;
  cc?: string[];
  bcc?: string[];
}

export interface ReplyCategory {
  /** Stable snake_case output handle; other is reserved. */
  key: string;
  label: string;
  description: string;
}

export interface FlowClassifyReplyStepInput extends Record<string, unknown> {
  type: 'classify_reply';
  action_name?: string;
  categories: ReplyCategory[];
  /** Includes every category key and other, even when its path is empty. */
  branches: Record<string, Record<string, unknown>[]>;
}

export interface FlowWaitStepInput extends Record<string, unknown> {
  type: 'wait';
  /** Original not-before delay; zero is allowed when send_at is set. */
  duration: number;
  send_at?: string;
  /** IANA zone pinned on approval; defaults from the account when omitted. */
  time_zone?: string;
}

export type ProductBinding =
  | { path: `event.${string}`; index?: number }
  | { path: `event.${string}`; limit: number };

export type EventProductSection = ({
  type: 'product';
  binding: { path: `event.${string}`; index?: number };
} | {
  type: 'products' | 'gallery';
  binding: { path: `event.${string}`; limit: number };
}) & {
  props?: Record<string, unknown>;
  styles?: Record<string, unknown>;
}

export type UpdateFlow = Omit<CreateFlow, 'idempotencyKey'>;

export interface UpdateTemplate {
  name?: string;
  subject?: string;
  body?: string;
  preheader?: string;
  fromName?: string;
  fromEmail?: string;
  replyTo?: string;
  design?: Record<string, unknown>;
}

/**
 * Recipients for a test email. Omit `email` and `contactId` to use the brand's
 * saved test recipients. Tests go to the account's own people and verified
 * domains, plus up to 10 other addresses per 30 days.
 */
export interface SendTestParams {
  /** Original trigger data for event fields and bound product sections; does not record an Event. */
  eventData?: Record<string, unknown>;
  email?: string | string[];
  /** Sends to this contact, personalized with their data. */
  contactId?: number;
  /** Personalizes a test to `email` with this contact's data, without mailing the contact. */
  sampleContactId?: number;
  /** Generated per call when omitted. Reuse a key only to retry the same send. */
  idempotencyKey?: string;
}

export interface SendTestRecipientResult {
  email: string;
  success: boolean;
  /** `delivered` is the legacy acceptance label; new sends return `sent`. Neither proves inbox placement. */
  status: 'sent' | 'delivered' | 'pending' | 'failed';
  code: string;
  /** Human-readable dispatch or provider-feedback detail. */
  message?: string;
  /** Why this recipient's test was not sent. */
  error?: string;
  messageId?: number;
  providerId?: string;
}

/** A refused recipient is reported in `results`; the others still get the test. */
export interface SendTestResult {
  /** Dispatch acceptance is separate from recipient delivery and inbox placement. */
  outcome?: 'sent' | 'partial' | 'pending' | 'failed' | 'dry_run' | 'delivered';
  dryRun?: boolean;
  pending?: number;
  failed?: number;
  sent: number;
  results: SendTestRecipientResult[];
}

export interface PreviewParams {
  document: Record<string, unknown>;
  eventData?: Record<string, unknown>;
}

export interface UpdateBrand extends CreateBrand {
  senderIdentityId?: number;
  senderLocalPart?: string;
  /**
   * A sender change that would move or hold live or paused flows throws a 409 NitrosendError,
   * whose message says which, and changes nothing. Send the same update with `true` once the
   * user agrees.
   */
  confirmSenderFlows?: boolean;
}

export interface CreateDomain {
  name: string;
}

export interface CreateEvent {
  event: string;
  contactEmail?: string;
  contactId?: number;
  idempotencyKey: string;
  amount?: number | string;
  resourceUid?: string;
  resourceName?: string;
  resourceUrl?: string;
  test?: boolean;
  data?: Record<string, unknown>;
  utmSource?: string;
  utmMedium?: string;
  utmTerm?: string;
  utmContent?: string;
  utmCampaign?: string;
}

export interface CreateSegment {
  name?: string;
  filters?: Record<string, unknown>[];
}

export type UpdateSegment = CreateSegment;

export interface CreateList {
  name: string;
  segmentId?: number;
  contactIds?: number[];
}

export type UpdateList = CreateList;

export interface CreateMessage {
  channel: 'email' | 'sms';
  to: string;
  /** Email copies, up to 10 per list. Each distinct recipient consumes credit and sending allowance. */
  cc?: string[];
  /** Hidden email copies; never disclosed in the delivered message's headers. */
  bcc?: string[];
  /** Email subject line; required for email unless `templateId` is set. */
  subject?: string;
  /**
   * Plain text. Required for SMS. For email, HTML here is escaped, and when
   * `html` is set this is the plain-text alternative.
   */
  body?: string;
  /** The email's HTML body. */
  html?: string;
  templateId?: number;
  contactId?: number;
  from?: string;
  fromEmail?: string;
  fromName?: string;
  replyTo?: string;
  headers?: Record<string, string>;
  tags?: Record<string, string | number | boolean>;
  data?: Record<string, unknown>;
}

export interface BulkContactAction {
  actionType: 'add_to_list' | 'remove_from_list' | 'delete' | 'unsubscribe_email';
  ids: number[];
  listId?: number;
}

export interface BulkContactResult {
  affected: number;
  action: BulkContactAction['actionType'];
  listId?: number;
}

export interface CreateImport {
  signedId: string;
  resource?: 'contacts';
  parser?: 'default';
  /** Map CSV headers to fields, including email_status, email_opt_out and opt_in_at. Recognizable unsubscribes remain protected even when skipped. */
  columns?: Record<string, string | null> | string | null;
  options?: {
    listIds?: number[];
    emailAction?: 'unsubscribe' | 'block';
    [key: string]: unknown;
  } | string;
}

export interface IngestImage {
  imageData?: string;
  imageUrl?: string;
  signedId?: string;
  filename?: string;
  contentType?: string;
}

export interface MessageListParams extends ListParams {
  sourceType?: 'all' | 'campaign' | 'flow' | 'transactional' | 'test';
  flowId?: number;
  campaignId?: number;
  date?: string;
  channel?: 'email' | 'sms';
  status?: 'queued' | 'sent' | 'failed';
}

export interface SuppressionListParams extends ListParams {
  id?: number;
  email?: string;
  reason?: Suppression['reason'];
  sourceProvider?: string;
  active?: boolean;
}

export interface ImportListParams extends ListParams {
  resource?: 'contacts';
}

// =============================================================================
// Query param types
// =============================================================================

export interface ListParams {
  page?: number;
  limit?: number;
}

export interface ContactListParams extends ListParams {
  search?: string;
  listId?: number;
  /** Only the contacts in this saved segment, as its filters match them now. */
  segmentId?: number;
}

export interface EventListParams extends ListParams {
  event?: string;
  contactId?: number;
  amount?: number;
  resourceUid?: string;
  resourceName?: string;
  resourceUrl?: string;
  test?: boolean;
  utmSource?: string;
  utmMedium?: string;
  utmTerm?: string;
  utmContent?: string;
  utmCampaign?: string;
  browser?: string;
  os?: string;
  deviceType?: string;
  createdAfter?: string;
  createdBefore?: string;
}

export interface DomainListParams extends ListParams {}
