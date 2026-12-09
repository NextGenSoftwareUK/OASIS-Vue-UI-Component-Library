<template>
  <div v-if="controller" class="oasis-chat-widget" :style="{ position: 'fixed', bottom: '16px', zIndex: 1000, [position === 'bottom-left' ? 'left' : 'right']: '16px' }">
    <div v-if="open" style="width: min(380px, calc(100vw - 32px)); height: min(520px, 70vh); margin-bottom: 8px">
      <OASISMessaging :controller="controller" :theme="theme" :resolveName="resolveName" />
    </div>
    <button type="button" :aria-label="open ? 'Close chat' : `Open chat${unread ? ', ' + unread + ' unread' : ''}`"
      style="width: 52px; height: 52px; border-radius: 26px; border: 0; background: #00c8ff; color: #04121f; font-size: 22px; cursor: pointer; position: relative"
      @click="open = !open">
      💬
      <span v-if="unread > 0 && !open"
        style="position: absolute; top: -4px; right: -4px; background: #ff4d6d; color: #fff; border-radius: 10px; font-size: 12px; padding: 0 6px">{{ unread }}</span>
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import type { MessagingViewOptions } from '@oasisomniverse/web4-api/messaging';
import OASISMessaging from '../OASISMessaging/OASISMessaging.vue';
import { useOASISMessaging, type OASISClientLike } from '../../composables/useOASISMessaging';
import type { OASISMessagingEncryption } from '../../composables/messagingEncryption';

const props = withDefaults(defineProps<{
  client: OASISClientLike;
  avatarId?: string;
  /** End-to-end encryption: 'required' (default), 'whenAvailable', or 'off' (local tests only). */
  encryption?: OASISMessagingEncryption;
  position?: 'bottom-right' | 'bottom-left';
  defaultOpen?: boolean;
  theme?: MessagingViewOptions['theme'];
  resolveName?: MessagingViewOptions['resolveName'];
}>(), { position: 'bottom-right', defaultOpen: false, theme: 'oasis' });

const open = ref(props.defaultOpen);
const { controller, state } = useOASISMessaging(props.client, props.avatarId, { encryption: props.encryption });
const unread = computed(() => state.value.conversations.reduce((n, c) => n + c.unreadCount, 0));
</script>
