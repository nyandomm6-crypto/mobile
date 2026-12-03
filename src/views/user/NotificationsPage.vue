<template>
  <ion-page>
    <ion-header class="ion-no-border notif-header">
      <ion-toolbar class="notif-toolbar">
        <ion-title>
          <span class="brand">
            <span class="brand-dot" aria-hidden="true"></span>
            Notifications
          </span>
        </ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="notif-content">
      <div class="notif-wrap">

        <p v-if="items.length" class="notif-count">
          <template v-if="unreadCount">{{ unreadCount }} non {{ unreadCount > 1 ? 'lues' : 'lue' }}</template>
          <template v-else>Tout est lu</template>
        </p>

        <EmptyState v-if="!items.length" message="Aucune notification." :icon="notificationsOutline" />

        <ion-list v-else class="notif-list" lines="none">
          <ion-item
            v-for="n in items"
            :key="n.id"
            button
            :detail="false"
            class="notif-item"
            :class="{ unread: !n.read }"
            @click="open(n)"
          >
            <div v-if="n.imageUrl" slot="start" class="notif-thumb">
              <img :src="n.imageUrl" alt="" />
            </div>
            <div v-else slot="start" class="notif-thumb notif-thumb-fallback" aria-hidden="true">
              <ion-icon :icon="notificationsOutline" />
            </div>

            <ion-label class="ion-text-wrap">
              <h2>{{ n.titre }}</h2>
              <p class="notif-message">{{ n.message }}</p>
              <p v-if="n.createdAt" class="notif-date">
                {{ new Date(n.createdAt).toLocaleString('fr-FR') }}
              </p>
            </ion-label>

            <span v-if="!n.read" slot="end" class="new-pill">Nouveau</span>
          </ion-item>
        </ion-list>

      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem, IonLabel, IonIcon, onIonViewWillEnter } from '@ionic/vue';
import { notificationsOutline } from 'ionicons/icons';
import EmptyState from '@/components/EmptyState.vue';
import { useNotifications } from '@/composables/useNotifications';
import type { AppNotification } from '@/types/Notification';

const router = useRouter();
const { items, load, markRead } = useNotifications();
const unreadCount = computed(() => items.value.filter((n) => !n.read).length);

async function open(n: AppNotification) {
  await markRead(n);
  if (n.radioId) router.push(`/radio/${n.radioId}`);
}
onIonViewWillEnter(load);
</script>

<style scoped>
/* ============ THÈME ============ */
.notif-header,
.notif-toolbar,
.notif-content {
  --green: #1ed760;
  --muted: #aaa;
}

/* ============ BARRE DU HAUT ============ */
.notif-toolbar {
  --background: #121212;
  --color: #fff;
  --border-width: 0;
  padding-top: env(safe-area-inset-top);
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 1.1rem;
  font-weight: 800;
  letter-spacing: 0.3px;
}

.brand-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--green);
  box-shadow: 0 0 12px var(--green);
}

/* ============ PAGE ============ */
.notif-content {
  --background: #121212;
  color: #fff;
}

.notif-wrap {
  max-width: 640px;
  margin: 0 auto;
  padding:
    4px
    max(18px, env(safe-area-inset-right))
    24px
    max(18px, env(safe-area-inset-left));
  box-sizing: border-box;
}

.notif-count {
  margin: 8px 2px 10px;
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--muted);
}

/* ============ LISTE ============ */
.notif-list {
  padding: 0;
  background: transparent;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.notif-item {
  --background: #1c1c1c;
  --color: #fff;
  --border-radius: 14px;
  --padding-start: 12px;
  --inner-padding-end: 12px;
  --min-height: 76px;
  --ripple-color: rgba(255, 255, 255, 0.12);
  border-radius: 14px;
  overflow: hidden;
}

.notif-item.unread {
  --background: #232323;
  box-shadow: inset 3px 0 0 var(--green);
}

.notif-thumb {
  width: 52px;
  height: 52px;
  margin: 12px 12px 12px 0;
  border-radius: 10px;
  overflow: hidden;
  flex: 0 0 auto;
}

.notif-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.notif-thumb-fallback {
  display: grid;
  place-items: center;
  font-size: 24px;
  color: #fff;
  background: linear-gradient(145deg, #f2a65a, #b95750 55%, #281c3c);
}

ion-label {
  margin: 12px 0;
}

ion-label h2 {
  margin: 0 0 3px;
  font-size: 1rem;
  font-weight: 600;
  color: #fff;
}

.notif-item.unread ion-label h2 {
  font-weight: 800;
}

.notif-message {
  margin: 0;
  font-size: 0.88rem;
  line-height: 1.35;
  color: #ccc;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.notif-date {
  margin: 4px 0 0;
  font-size: 0.72rem;
  color: var(--muted);
}

.new-pill {
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 0.7rem;
  font-weight: 800;
  color: #000;
  background: var(--green);
}

/* ============ TABLETTE / DESKTOP ============ */
@media (min-width: 768px) {
  .notif-wrap {
    padding-top: 12px;
  }
}
</style>