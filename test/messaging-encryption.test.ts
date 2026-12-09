// @vitest-environment jsdom
import { createApp, defineComponent, h, type Component } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('@oasisomniverse/web4-api/messaging', () => {
  const state = { connection: 'offline', conversations: [], messages: {}, typing: {}, pendingCount: 0, authRequired: false };
  return {
    messagingFromClient: vi.fn(() => ({
      start: vi.fn(),
      dispose: vi.fn(),
      subscribe: vi.fn(() => () => {}),
      getState: () => state
    })),
    createMessagingView: vi.fn(() => ({ destroy: vi.fn() }))
  };
});

import { messagingFromClient } from '@oasisomniverse/web4-api/messaging';
import { useOASISMessaging, type OASISClientLike } from '../src/composables/useOASISMessaging';
import OASISMessaging from '../src/components/OASISMessaging/OASISMessaging.vue';
import OASISChatWidget from '../src/components/OASISChatWidget/OASISChatWidget.vue';

const client: OASISClientLike = {
  http: { baseUrl: 'https://api.example.test' },
  tokenStore: { getToken: () => 'jwt' },
  auth: { getSession: () => ({ avatarId: 'avatar-1' }) }
};

const unmounts: (() => void)[] = [];
function mount(component: Component, props: Record<string, unknown>) {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const app = createApp(component, props);
  app.mount(host);
  unmounts.push(() => { app.unmount(); host.remove(); });
}

afterEach(() => {
  while (unmounts.length) unmounts.pop()!();
  vi.mocked(messagingFromClient).mockClear();
});

const HookProbe = defineComponent({
  props: { encryption: { type: String, required: false } },
  setup(props) {
    useOASISMessaging(client, undefined, props.encryption ? { encryption: props.encryption as 'off' } : undefined);
    return () => h('div');
  }
});

describe('messaging components: end-to-end encryption', () => {
  const cases: [string, Component][] = [
    ['<OASISMessaging>', OASISMessaging],
    ['<OASISChatWidget>', OASISChatWidget],
    ['useOASISMessaging', HookProbe]
  ];

  for (const [name, component] of cases) {
    it(`${name} creates its controller with encryption 'required' by default`, () => {
      mount(component, name === 'useOASISMessaging' ? {} : { client });
      expect(messagingFromClient).toHaveBeenCalledWith(client, 'avatar-1', { encryption: 'required' });
    });

    it(`${name} passes an explicit opt-out through`, () => {
      mount(component, name === 'useOASISMessaging' ? { encryption: 'off' } : { client, encryption: 'off' });
      expect(messagingFromClient).toHaveBeenCalledWith(client, 'avatar-1', { encryption: 'off' });
    });
  }
});
