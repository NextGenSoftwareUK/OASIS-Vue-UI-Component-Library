<template>
  <div ref="host" class="oasis-messaging-host" style="height: 100%; min-height: 360px"></div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import {
  messagingFromClient, createMessagingView,
  type MessagingController, type MessagingView, type MessagingViewOptions
} from '@oasisomniverse/web4-api/messaging';
import type { OASISClientLike, OASISMessagingController } from '../../composables/useOASISMessaging';
import { messagingEncryption, type OASISMessagingEncryption } from '../../composables/messagingEncryption';

const props = withDefaults(defineProps<{
  /** A signed-in OASISClient. Omit when passing a shared `controller`. */
  client?: OASISClientLike;
  controller?: MessagingController;
  avatarId?: string;
  /**
   * End-to-end encryption of the controller this component creates: 'required' (default) never sends plain text,
   * 'whenAvailable' sends plain text to recipients without a device key, 'off' is for local tests only.
   * A shared `controller` keeps its own mode.
   */
  encryption?: OASISMessagingEncryption;
  theme?: MessagingViewOptions['theme'];
  resolveName?: MessagingViewOptions['resolveName'];
  initialConversationId?: string;
  allowNewConversations?: boolean;
  placeholder?: string;
}>(), { theme: 'oasis', allowNewConversations: true });

const host = ref<HTMLElement | null>(null);
let owned: OASISMessagingController | null = null;
let view: MessagingView | null = null;

function mount() {
  if (!host.value) return;
  view?.destroy();
  let controller = props.controller;
  if (!controller) {
    owned?.dispose();
    owned = null;
    const id = props.avatarId || props.client?.auth?.getSession?.()?.avatarId;
    if (!props.client || !id) return;
    owned = messagingFromClient(props.client, id, { encryption: messagingEncryption(props.encryption) }) as OASISMessagingController;
    void owned.start();
    controller = owned;
  }
  view = createMessagingView(host.value, controller, {
    theme: props.theme, resolveName: props.resolveName, initialConversationId: props.initialConversationId,
    allowNewConversations: props.allowNewConversations, placeholder: props.placeholder
  });
}

onMounted(mount);
watch(() => [props.client, props.controller, props.avatarId, props.encryption, props.theme], mount);
onBeforeUnmount(() => { view?.destroy(); owned?.dispose(); });
</script>
