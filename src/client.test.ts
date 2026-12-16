import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Nitrosend, VERSION } from './index.js';

const PACKAGE_VERSION: string = JSON.parse(
  readFileSync(new URL('../package.json', import.meta.url), 'utf8'),
).version;
const USER_AGENT = `nitrosend-sdk/${PACKAGE_VERSION}`;

const originalFetch = globalThis.fetch;

test('reply sources, categories and nested snake_case branch handles survive the transport unchanged', async () => {
  let sent: unknown;
  globalThis.fetch = async (_input, init) => {
    sent = JSON.parse(init?.body as string);
    return new Response('{}', { status: 200, headers: { 'Content-Type': 'application/json' } });
  };
  const graph = {
    trigger: { event: 'message', reply_source: { type: 'flow', id: 123 }, stop_on_reply: false },
    steps: [{ type: 'classify_reply', categories: [
      { key: 'needs_help', label: 'Needs help', description: 'Asks for support.' },
      { key: 'interested', label: 'Interested', description: 'Wants details.' },
    ], branches: { needs_help: [{ type: 'reply', body: 'Thanks {{ contact.first_name }}.', reply_all: true, cc: ['team@example.com'] }], interested: [], other: [] } }],
  };
  await new Nitrosend({ apiKey: 'nskey_local_test' }).flows.create(graph);
  assert.deepEqual(sent, graph);
});

test('commerce graphs and preview event data keep their exact source keys', async () => {
  const bodies: unknown[] = [];
  globalThis.fetch = async (_input, init) => {
    bodies.push(JSON.parse(init?.body as string));
    return new Response('{}', { status: 200, headers: { 'Content-Type': 'application/json' } });
  };
  const ns = new Nitrosend({ apiKey: 'nskey_test_commerce' });
  const eventData = { currency: 'EUR', items: [{ product_name: 'Kip', product_url: 'https://shop.example/item', originalSKU: 'ABC' }] };
  await ns.templates.sendTest(12, { email: 'owner@example.com', eventData, idempotencyKey: 'same-test' });
  await ns.templates.preview({ document: { sections: [] }, eventData });
  const trigger = { event: 'cart_add', exit_events: ['purchase'] };
  const steps = [{ type: 'wait', duration: 0, send_at: '09:00', time_zone: 'Europe/Amsterdam' }];
  await ns.flows.create({ trigger, steps });
  assert.deepEqual(bodies, [
    { email: 'owner@example.com', event_data: eventData },
    { document: { sections: [] }, event_data: eventData },
    { trigger, steps },
  ]);
});

afterEach(() => {
  globalThis.fetch = originalFetch;
});

function captureHeaders(): Headers[] {
  const seen: Headers[] = [];
  globalThis.fetch = async (_input, init) => {
    seen.push(new Headers(init?.headers));
    return new Response('{}', { status: 200, headers: { 'Content-Type': 'application/json' } });
  };
  return seen;
}

test('the generated version matches package.json', () => {
  assert.equal(VERSION, PACKAGE_VERSION);
});

test('integration setup returns the scoped browser link with a read-only request', async () => {
  const link = {
    purpose: 'migrate',
    provider: 'klaviyo',
    brand: { id: 4, name: 'Example' },
    url: 'https://app.nitrosend.com/my/contacts/import?account_id=1&brand_id=4&migration_provider=klaviyo',
  };
  globalThis.fetch = async (input, init) => {
    const url = new URL(String(input));
    assert.equal(url.pathname, '/v1/my/integrations/setup_link');
    assert.deepEqual(Object.fromEntries(url.searchParams), { purpose: 'migrate', provider: 'klaviyo' });
    assert.equal(init?.method, 'GET');
    assert.equal(init?.body, undefined);
    assert.equal(new Headers(init?.headers).get('X-Brand-SID'), 'brand_4');
    return new Response(JSON.stringify(link));
  };
  const ns = new Nitrosend({ apiKey: 'nskey_test_abc123', brandSid: 'brand_4' });
  assert.deepEqual(await ns.integrations.setupLink({ purpose: 'migrate', provider: 'klaviyo' }), link);
});

test('inboxes keep the native API envelopes, server quote and retry identity', async () => {
  const requests: { url: string; method?: string; body: unknown; key: string | null }[] = [];
  globalThis.fetch = async (input, init) => {
    requests.push({ url: String(input), method: init?.method, body: init?.body ? JSON.parse(String(init.body)) : null,
      key: new Headers(init?.headers).get('Idempotency-Key') });
    return new Response(JSON.stringify(String(input).includes('/capacity')
      ? { offer: { quantity: 43, recurring_total_cents: 4300 } }
      : { id: 1, reply_available: false, status: 'archived' }), { status: 200 });
  };
  const ns = new Nitrosend({ apiKey: 'nskey_test_abc123', brandSid: 'brand_1' });
  await ns.inboxes.create({ domainId: 4, localPart: 'scout', displayName: 'Scout Alice' }, { idempotencyKey: 'new-scout' });
  assert.deepEqual(requests[0].body, { inbox: { domain_id: 4, local_part: 'scout', display_name: 'Scout Alice' } });
  assert.equal(requests[0].key, 'new-scout');
  const archived = await ns.inboxes.update(1, { status: 'archived' });
  assert.equal(archived.replyAvailable, false);
  const quote = await ns.inboxes.capacity(43);
  assert.equal(quote.offer?.recurringTotalCents, 4300);
  assert.ok(requests[2].url.endsWith('/v1/my/inboxes/capacity?quantity=43'));
  assert.equal('delete' in ns.inboxes, false);
  await ns.inboxes.update(1, { coexistenceEnabled: false });
  assert.deepEqual(requests[3].body, { inbox: { coexistence_enabled: false } });
});

test('hosted renames send the current hostname precondition and expose the updated brand', async () => {
  let requestBody: unknown;
  let requestUrl: string | undefined;
  globalThis.fetch = async (input, init) => {
    requestUrl = String(input);
    requestBody = JSON.parse(init?.body as string);
    return new Response(JSON.stringify({ id: 1, sid: 'brand_1', email_from_email: 'hello@new-name.nitrosend.net',
      brand_subdomain: { fqdn: 'new-name.nitrosend.net', fqdn_changeable: true } }),
    { status: 200, headers: { 'Content-Type': 'application/json' } });
  };
  const ns = new Nitrosend({ apiKey: 'nskey_test_abc123' });
  const brand = await ns.brands.renameHostedSender('brand_1', {
    subdomain: 'new-name', expectedFqdn: 'old-name.nitrosend.net',
  });
  assert.ok(requestUrl?.endsWith('/v1/my/brands/brand_1/rename_hosted_sender'));
  assert.deepEqual(requestBody, { subdomain: 'new-name', expected_fqdn: 'old-name.nitrosend.net' });
  assert.equal(brand.emailFromEmail, 'hello@new-name.nitrosend.net');
  assert.equal(brand.brandSubdomain?.fqdnChangeable, true);
});

test('campaign template attributes go out in snake_case, with the design left as written', async () => {
  let requestBody: unknown;
  globalThis.fetch = async (_input, init) => {
    requestBody = JSON.parse(init?.body as string);
    return new Response('{}', { status: 200, headers: { 'Content-Type': 'application/json' } });
  };
  const ns = new Nitrosend({ apiKey: 'nskey_test_abc123' });

  await ns.campaigns.update(14834, {
    templateAttributes: { id: 23507, ifVersion: 1, fromName: 'Ada', design: { sections: [{ blockType: 'text' }] } },
  });

  assert.deepEqual(requestBody, {
    template_attributes: { id: 23507, if_version: 1, from_name: 'Ada', design: { sections: [{ blockType: 'text' }] } },
  });
});

test('a campaign send carries the draft preconditions the endpoint requires', async () => {
  let requestBody: unknown;
  let requestUrl: string | undefined;
  globalThis.fetch = async (input, init) => {
    requestUrl = String(input);
    requestBody = JSON.parse(init?.body as string);
    return new Response('{}', { status: 200, headers: { 'Content-Type': 'application/json' } });
  };
  const ns = new Nitrosend({ apiKey: 'nskey_test_abc123' });

  await ns.campaigns.send(14931, {
    expectedCampaignUpdatedAt: '2026-10-22T11:23:58.123456Z',
    templateIfVersion: 3,
    deliverAt: '2026-10-22T12:00:00Z',
  });

  assert.ok(requestUrl?.endsWith('/v1/my/campaigns/14931/send'));
  assert.deepEqual(requestBody, {
    expected_campaign_updated_at: '2026-10-22T11:23:58.123456Z',
    template_if_version: 3,
    deliver_at: '2026-10-22T12:00:00Z',
  });
});

test('every request names the SDK with a versioned User-Agent', async () => {
  const seen = captureHeaders();
  const ns = new Nitrosend({ apiKey: 'nskey_test_abc123', brandSid: 'brand_1' });

  await ns.contacts.create({ email: 'alice@example.com' });
  await ns.messages.send(
    { channel: 'email', to: 'alice@example.com', subject: 'Hi', body: 'Hello' },
    'receipt-1',
  );

  assert.equal(seen.length, 2);
  for (const headers of seen) {
    assert.equal(headers.get('user-agent'), USER_AGENT);
    assert.equal(headers.get('authorization'), 'Bearer nskey_test_abc123');
    assert.equal(headers.get('x-brand-sid'), 'brand_1');
  }
  assert.equal(seen[1].get('idempotency-key'), 'receipt-1');
});

test('transactional copies retain the exact envelope and retry key', async () => {
  let body: unknown;
  let key: string | null = null;
  globalThis.fetch = async (_input, init) => {
    body = JSON.parse(String(init?.body));
    key = new Headers(init?.headers).get('Idempotency-Key');
    return new Response('{}', { status: 200 });
  };
  const ns = new Nitrosend({ apiKey: 'nskey_test_abc123' });
  const params = { channel: 'email' as const, to: 'owner@example.test', subject: 'Receipt', body: 'Thanks',
    cc: ['stakeholder@example.test'], bcc: ['records@example.test'] };
  await ns.messages.send(params, 'copied-receipt');
  assert.deepEqual(body, params);
  assert.equal(key, 'copied-receipt');
});

test('domain receiving status requests the selected inbox and preserves its identity', async () => {
  let requestUrl: string | undefined;
  const delivery = { received_at: '2026-12-14T00:00:00Z', message: 'Verify delivery, then send a new test.' };
  globalThis.fetch = async (input) => {
    requestUrl = String(input);
    return new Response(JSON.stringify({ id: 41, inbound_setup: {
      method: 'provider_forwarding', status: 'pending', requires_inbox_selection: false,
      inbox: { id: 10, address: 'scout@example.com', status: 'active' },
      provider_forwarding: { provider: 'google_workspace', forwarding_address: 'fwd-test@example.net', unverified_delivery: delivery },
    } }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  };
  const ns = new Nitrosend('nskey_test_abc123');
  const domain = await ns.domains.get(41, { inboxId: 10 });
  assert.equal(new URL(requestUrl!).searchParams.get('inbox_id'), '10');
  assert.equal(domain.inboundSetup?.inbox?.id, 10);
  assert.equal(domain.inboundSetup?.requiresInboxSelection, false);
  assert.deepEqual(domain.inboundSetup?.providerForwarding?.unverifiedDelivery, {
    receivedAt: delivery.received_at, message: delivery.message,
  });
});

test('verify posts to verify and returns what is outstanding', async () => {
  let request: { url: string; method?: string } | undefined;
  globalThis.fetch = async (input, init) => {
    request = { url: String(input), method: init?.method };
    return new Response(JSON.stringify({ id: 41, status: 'pending', outstanding: {
      code: 'provider_confirmation', action_required: false, items: [{ domain: 'send.example.com', check: 'verification' }],
      message: 'Your DNS records are in place.', next_check_at: '2026-11-03T04:00:00Z',
    } }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  };
  const ns = new Nitrosend('nskey_test_abc123');
  const domain = await ns.domains.verify(41);
  assert.equal(request?.method, 'POST');
  assert.ok(request?.url.endsWith('/v1/my/domains/41/verify'));
  assert.equal(domain.outstanding?.code, 'provider_confirmation');
  assert.equal(domain.outstanding?.nextCheckAt, '2026-11-03T04:00:00Z');
});

test('flow analytics sends the window and keeps each step and the removed entry', async () => {
  let url: string | undefined;
  globalThis.fetch = async (input) => {
    url = String(input);
    return new Response(JSON.stringify({
      interval: 'day', has_sends: true, summary: { sent: 3 }, series: [],
      steps: [
        { action_id: 5, name: 'Welcome', sent: 2, open_rate: 0.5 },
        { action_id: null, name: null, removed: true, sent: 1, open_rate: null },
      ],
    }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  };
  const ns = new Nitrosend('nskey_test_abc123');
  const analytics = await ns.flows.analytics(9, { since: '30d' });
  assert.ok(url?.endsWith('/v1/my/flows/9/analytics?since=30d'));
  assert.equal(analytics.hasSends, true);
  assert.deepEqual(analytics.steps.map((step) => [step.actionId, step.name, step.removed, step.openRate]),
    [[5, 'Welcome', undefined, 0.5], [null, null, true, null]]);
  await ns.flows.analytics(9);
  assert.ok(url?.endsWith('/v1/my/flows/9/analytics'));
});

test('campaign analytics reads the campaign and keeps pending, the unsubscribe fields and the complaint rate', async () => {
  let request: { url: string; method?: string } | undefined;
  globalThis.fetch = async (input, init) => {
    request = { url: String(input), method: init?.method };
    return new Response(JSON.stringify({ has_sends: false, pending: true, summary: {
      sent: 0, delivered: 0, bounced: 0, opens: 0, total_opens: 0, clicks: 0, total_clicks: 0, forwards: 0,
      delivered_rate: null, open_rate: null, click_rate: null, bounce_rate: null,
      unsubscribes: null, unsubscribe_rate: null, complaints: 0, complaint_rate: null,
      unsubscribes_counted_since: '2026-12-01T03:00:00Z',
    } }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  };
  const ns = new Nitrosend('nskey_test_abc123');
  const analytics = await ns.campaigns.analytics(7);
  assert.equal(request?.method, 'GET');
  assert.ok(request?.url.endsWith('/v1/my/campaigns/7/analytics'));
  assert.equal(analytics.pending, true);
  assert.equal(analytics.hasSends, false);
  assert.equal(analytics.summary.unsubscribeRate, null);
  assert.equal(analytics.summary.unsubscribesCountedSince, '2026-12-01T03:00:00Z');
  assert.strictEqual(analytics.summary.complaintRate, null);
});

test('campaign analytics camel-cases its hourly series', async () => {
  globalThis.fetch = async () => new Response(JSON.stringify({
    has_sends: true, pending: false, summary: {}, interval: 'hour',
    series: [{ bucket_start: '2026-12-03T09:00:00Z', opens: 1, total_clicks: 2 }],
  }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  const analytics = await new Nitrosend('nskey_test_abc123').campaigns.analytics(7);
  assert.equal(analytics.interval, 'hour');
  assert.deepEqual(analytics.series, [{ bucketStart: '2026-12-03T09:00:00Z', opens: 1, totalClicks: 2 }]);
});

test('contact requests distinguish omitted consent from explicit true, false and null', async () => {
  const bodies: unknown[] = [];
  globalThis.fetch = async (_input, init) => {
    bodies.push(JSON.parse(init?.body as string));
    return new Response('{}', { status: 200, headers: { 'Content-Type': 'application/json' } });
  };
  const ns = new Nitrosend({ apiKey: 'nskey_test_abc123' });

  await ns.contacts.create({ email: 'alice@example.com' });
  for (const optIn of [true, false, null]) {
    await ns.contacts.update(123, { email: 'alice@example.com', optIn });
  }
  assert.deepEqual(bodies, [
    { email: 'alice@example.com' },
    { email: 'alice@example.com', opt_in: true },
    { email: 'alice@example.com', opt_in: false },
    { email: 'alice@example.com', opt_in: null },
  ]);
});

test('messages.send refuses to send without an idempotency key', async () => {
  const seen = captureHeaders();
  const ns = new Nitrosend('nskey_test_abc123');
  const params = { channel: 'email' as const, to: 'alice@example.com', subject: 'Hi', body: 'Hello' };

  for (const key of [undefined, '', '  ']) {
    await assert.rejects(
      // @ts-expect-error the key is required; plain JavaScript can still omit it
      ns.messages.send(params, key),
      /messages\.send needs an idempotency key/,
    );
  }
  assert.equal(seen.length, 0);
});

test('a retried send carries the same idempotency key', async () => {
  const keys: Array<string | null> = [];
  globalThis.fetch = async (_input, init) => {
    keys.push(new Headers(init?.headers).get('idempotency-key'));
    const status = keys.length === 1 ? 502 : 201;
    return new Response(JSON.stringify({ id: 9, status: 'sent', rfc_message_id: 'wire@example.com' }), { status, headers: { 'Content-Type': 'application/json' } });
  };
  const ns = new Nitrosend('nskey_test_abc123');

  const message = await ns.messages.send(
    { channel: 'email', to: 'alice@example.com', subject: 'Hi', html: '<p>Hello</p>' },
    'receipt-9',
  );

  assert.equal(message.id, 9);
  assert.equal(message.rfcMessageId, 'wire@example.com');
  assert.deepEqual(keys, ['receipt-9', 'receipt-9']);
});


test('subdomain sharing preserves the owner route, nested request and recipient scope', async () => {
  const seen: { url: string; method?: string; body: unknown }[] = [];
  globalThis.fetch = async (input, init) => {
    seen.push({ url: String(input), method: init?.method, body: init?.body ? JSON.parse(String(init.body)) : null });
    return new Response(JSON.stringify({ id: 8, sending_domain_id: 8, brand_sid: 'recipient', active: init?.method !== 'DELETE' }), { status: 200 });
  };
  const ns = new Nitrosend({ apiKey: 'nskey_test_abc123' });
  await ns.domains.sharedSubdomains(4, { q: 'client', page: 2 });
  const child = await ns.domains.shareSubdomain(4, { subdomain: 'scout', brandSid: 'recipient' });
  assert.equal(child.brandSid, 'recipient');
  assert.equal(child.sendingDomainId, 8);
  assert.ok(seen[0].url.endsWith('/v1/my/domains/4/subdomains?q=client&page=2'));
  assert.deepEqual(seen[1].body, { subdomain: { subdomain: 'scout', brand_sid: 'recipient' } });
  assert.equal((await ns.domains.stopSharingSubdomain(4, 8)).active, false);
  assert.equal(seen[2].method, 'DELETE');
  assert.ok(seen[2].url.endsWith('/v1/my/domains/4/subdomains/8'));
});
