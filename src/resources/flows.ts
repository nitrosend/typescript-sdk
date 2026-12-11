import { Resource } from '../resource.js';
import type { Flow, FlowAnalytics, FlowAnalyticsSince, FlowAnalyticsStep, CreateFlow, UpdateFlow, ListParams } from '../types.js';
import type { PaginatedResponse } from '../pagination.js';
import { idempotencyHeader, toCamelBody } from '../utils.js';

export class Flows extends Resource<Flow, CreateFlow, UpdateFlow> {
  protected get path() { return '/v1/my/flows'; }
  protected get paginated() { return true; }

  override async list(params?: ListParams): Promise<PaginatedResponse<Flow>> {
    return super.list(params as Record<string, unknown>) as Promise<PaginatedResponse<Flow>>;
  }

  override async create(params: CreateFlow): Promise<Flow> {
    const { idempotencyKey, ...body } = params;
    const { data } = await this.client.request<Flow>('POST', this.path, {
      body: body as Record<string, unknown>,
      headers: idempotencyHeader(idempotencyKey),
    });
    return data;
  }

  /**
   * The flow's email engagement for a window of send dates (all time when
   * `since` is omitted, as a monthly series) and the same counts for each
   * email step, in flow order.
   */
  async analytics(id: number, params: { since?: FlowAnalyticsSince } = {}): Promise<FlowAnalytics> {
    const { data } = await this.client.request<FlowAnalytics>('GET', `${this.path}/${id}/analytics`, { query: params });
    // The client passes `steps` through raw, as a flow's graph; here they are counts.
    return { ...data, steps: data.steps.map((step) => toCamelBody(step) as FlowAnalyticsStep) };
  }

  async spec(): Promise<Record<string, unknown>> {
    const { data } = await this.client.request<Record<string, unknown>>('GET', `${this.path}/spec`);
    return data;
  }
}
