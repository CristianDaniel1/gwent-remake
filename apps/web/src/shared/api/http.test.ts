import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { apiServer, http, HttpResponse } from '@/test/msw';
import { apiRequest, ApiRequestError } from './http';

const ItemSchema = z.object({ name: z.string() });

const requestError = async (request: Promise<unknown>): Promise<unknown> => {
  try {
    await request;
  } catch (error) {
    return error;
  }
  throw new Error('The request did not fail');
};

describe('apiRequest', () => {
  it('sends the body as JSON and returns the validated response', async () => {
    let sent: unknown;
    apiServer.use(
      http.post('*/api/items', async ({ request }) => {
        sent = await request.json();
        return HttpResponse.json({ name: 'Geralt', extra: true });
      }),
    );
    const item = await apiRequest('/items', {
      method: 'POST',
      body: { name: 'Geralt' },
      schema: ItemSchema,
    });
    expect(sent).toEqual({ name: 'Geralt' });
    expect(item).toEqual({ name: 'Geralt' });
  });

  it('returns nothing for 204 or without a schema', async () => {
    apiServer.use(http.delete('*/api/items/1', () => new HttpResponse(null, { status: 204 })));
    await expect(apiRequest('/items/1', { method: 'DELETE', schema: ItemSchema })).resolves.toBe(
      undefined,
    );
  });

  it('fails with the status and the error body the server sent', async () => {
    const body = { statusCode: 409, error: 'CONFLICT', message: 'Username already taken' };
    apiServer.use(http.post('*/api/items', () => HttpResponse.json(body, { status: 409 })));
    const error = await requestError(apiRequest('/items', { method: 'POST', body: {} }));
    expect(error).toBeInstanceOf(ApiRequestError);
    expect(error).toMatchObject({ status: 409, body, message: 'Username already taken' });
  });

  it('fails with only the status when the error body is not the API format', async () => {
    apiServer.use(http.get('*/api/items', () => new HttpResponse('Bad gateway', { status: 502 })));
    const error = await requestError(apiRequest('/items'));
    expect(error).toMatchObject({ status: 502, body: null, message: 'HTTP 502' });
  });

  it('fails with status 0 when the network is down', async () => {
    apiServer.use(http.get('*/api/items', () => HttpResponse.error()));
    const error = await requestError(apiRequest('/items'));
    expect(error).toBeInstanceOf(ApiRequestError);
    expect(error).toMatchObject({ status: 0, body: null });
  });

  it('lets an aborted request fail as an abort, not as an API error', async () => {
    apiServer.use(http.get('*/api/items', () => HttpResponse.json({ name: 'Geralt' })));
    const controller = new AbortController();
    controller.abort();
    const error = await requestError(
      apiRequest('/items', { schema: ItemSchema, signal: controller.signal }),
    );
    expect(error).not.toBeInstanceOf(ApiRequestError);
    expect(error).toMatchObject({ name: 'AbortError' });
  });

  it('rejects a response that does not match the schema', async () => {
    apiServer.use(http.get('*/api/items', () => HttpResponse.json({ name: 7 })));
    await expect(apiRequest('/items', { schema: ItemSchema })).rejects.toThrow();
  });
});
