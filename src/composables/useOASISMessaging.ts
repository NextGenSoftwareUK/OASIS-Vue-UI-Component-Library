import { onBeforeUnmount, onMounted, shallowRef, type Ref } from 'vue';
import { messagingFromClient, type MessagingController, type MessagingState } from '@oasisomniverse/web4-api/messaging';
import { messagingEncryption, type OASISMessagingEncryption } from './messagingEncryption';

/** Structural view of a signed-in `OASISClient` from `@oasisomniverse/web4-api`. */
export interface OASISClientLike {
  http: { baseUrl: string };
  tokenStore: { getToken(): string | null };
  auth?: { getSession?: () => { avatarId?: string } | null | undefined };
}

export type OASISMessagingController = MessagingController & { dispose(): void };

/**
 * Creates and starts an offline-first messaging controller for the signed-in avatar (OASIS SSO / HerzID) and
 * exposes its state as a ref. Share `controller` with <OASISMessaging :controller> and <OASISChatWidget>.
 * End-to-end encryption is 'required' unless `options.encryption` is 'whenAvailable' or 'off' (local tests only).
 */
export function useOASISMessaging(
  client: OASISClientLike, avatarId?: string, options: { encryption?: OASISMessagingEncryption } = {}
): { controller: OASISMessagingController; state: Ref<MessagingState> } {
  const id = avatarId || client.auth?.getSession?.()?.avatarId;
  if (!id) throw new Error('useOASISMessaging needs a signed-in client or an avatarId.');
  const controller = messagingFromClient(client, id, { encryption: messagingEncryption(options.encryption) }) as OASISMessagingController;
  const state = shallowRef<MessagingState>(controller.getState());
  const unsubscribe = controller.subscribe((s) => { state.value = s; });
  onMounted(() => { void controller.start(); });
  onBeforeUnmount(() => { unsubscribe(); controller.dispose(); });
  return { controller, state };
}

/** Subscribe an existing (shared) controller to a ref. */
export function useOASISMessagingState(controller: MessagingController): Ref<MessagingState> {
  const state = shallowRef<MessagingState>(controller.getState());
  const unsubscribe = controller.subscribe((s) => { state.value = s; });
  onBeforeUnmount(unsubscribe);
  return state;
}
