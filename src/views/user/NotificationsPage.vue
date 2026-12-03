<template>
  <ion-page>
    <!-- HEADER -->
    <ion-header class="ion-no-border app-header">
      <ion-toolbar>
        <ion-title>
          <div class="header-title">
            <span>Notifications</span>
            <span v-if="unreadCount" class="header-badge">
              {{ unreadCount }}
            </span>
          </div>
        </ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="app-content">
      <div class="app-wrap">

        <!-- INTRODUCTION -->
        <div v-if="items.length" class="notification-intro">
          <div>
            <h2>Centre de notifications</h2>
            <p>
              <template v-if="unreadCount">
                Vous avez {{ unreadCount }}
                notification{{ unreadCount > 1 ? 's' : '' }} non lue{{ unreadCount > 1 ? 's' : '' }}.
              </template>
              <template v-else>
                Vous êtes à jour !
              </template>
            </p>
          </div>

          <div class="intro-icon">
            <ion-icon :icon="notificationsOutline" />
          </div>
        </div>

        <!-- EMPTY STATE -->
        <EmptyState
          v-if="!items.length"
          message="Vous n'avez aucune notification pour le moment."
          :icon="notificationsOutline"
        />

        <!-- NOTIFICATIONS -->
        <ion-list v-else class="app-list" lines="none">

          <div class="section-heading">
            <span>Récemment reçues</span>
            <span class="section-count">{{ items.length }}</span>
          </div>

          <ion-item
            v-for="n in items"
            :key="n.id"
            button
            :detail="false"
            class="app-item"
            :class="{ 'is-unread': !n.read }"
            @click="open(n)"
          >

            <!-- IMAGE -->
            <div slot="start" class="thumb">
              <CachedImage
                v-if="n.imageUrl"
                :url="n.imageUrl"
                :alt="n.titre"
              />

              <div v-else class="cover-fallback">
                <ion-icon :icon="notificationsOutline" />
              </div>
            </div>

            <!-- CONTENT -->
            <ion-label class="ion-text-wrap">

              <div class="notif-heading">
                <h2>{{ n.titre }}</h2>

                <span v-if="!n.read" class="unread-dot"></span>
              </div>

              <p class="notif-message">
                {{ n.message }}
              </p>

              <div class="notif-footer">
                <span v-if="n.createdAt" class="notif-date">
                  <ion-icon :icon="timeOutline" />
                  {{ new Date(n.createdAt).toLocaleString('fr-FR') }}
                </span>

                <span v-if="!n.read" class="new-pill">
                  Nouveau
                </span>
              </div>

            </ion-label>

            <ion-icon
              slot="end"
              :icon="chevronForwardOutline"
              class="arrow-icon"
            />

          </ion-item>
        </ion-list>

      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRouter } from 'vue-router';

import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonList,
  IonItem,
  IonLabel,
  IonIcon,
  onIonViewWillEnter
} from '@ionic/vue';

import {
  notificationsOutline,
  timeOutline,
  chevronForwardOutline
} from 'ionicons/icons';

import EmptyState from '@/components/EmptyState.vue';
import CachedImage from '@/components/CachedImage.vue';
import { useNotifications } from '@/composables/useNotifications';
import type { AppNotification } from '@/types/Notification';

const router = useRouter();

const { items, load, markRead } = useNotifications();

const unreadCount = computed(() =>
  items.value.filter(n => !n.read).length
);

async function open(n: AppNotification) {
  await markRead(n);

  if (n.radioId) {
    router.push(`/radio/${n.radioId}`);
  }
}

onIonViewWillEnter(load);
</script>

<style scoped>
/* HEADER */

.app-header ion-toolbar {
  --background: var(--ion-background-color);
  --padding-top: 8px;
  --padding-bottom: 8px;
}

.header-title {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 23px;
  font-weight: 800;
}

.header-badge {
  min-width: 22px;
  height: 22px;
  padding: 0 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50px;
  background: var(--app-accent);
  color: white;
  font-size: 11px;
}

/* CONTENT */

.app-content {
  --background: var(--ion-background-color);
}

.app-wrap {
  padding: 18px 16px 30px;
  max-width: 650px;
  margin: auto;
}

/* INTRO */

.notification-intro {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  margin-bottom: 26px;
  border-radius: 20px;
  background: var(--app-surface, var(--ion-card-background));
  border: 1px solid var(--app-border, rgba(128,128,128,.15));
}

.notification-intro h2 {
  margin: 0 0 7px;
  font-size: 17px;
  font-weight: 800;
  color: var(--ion-text-color);
}

.notification-intro p {
  margin: 0;
  font-size: 13px;
  color: var(--app-text-3);
}

.intro-icon {
  width: 48px;
  height: 48px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 15px;
  background: var(--app-accent);
  color: white;
  font-size: 24px;
}

/* LIST */

.app-list {
  background: transparent;
  padding: 0;
}

.section-heading {
  display: flex;
  align-items: center;
  gap: 9px;
  margin: 0 0 14px 4px;
  font-size: 14px;
  font-weight: 800;
  color: var(--ion-text-color);
}

.section-count {
  padding: 3px 8px;
  border-radius: 20px;
  background: var(--app-surface);
  color: var(--app-text-3);
  font-size: 11px;
}

/* ITEM */

ion-item.app-item {
  --background: var(--app-surface, var(--ion-card-background));
  --border-radius: 17px;
  --padding-start: 12px;
  --padding-end: 12px;
  --inner-padding-end: 0;
  --min-height: 100px;

  margin-bottom: 12px;
  border: 1px solid var(--app-border, rgba(128,128,128,.12));
  border-radius: 17px;
  overflow: hidden;
  transition: transform .2s ease;
}

ion-item.app-item:active {
  transform: scale(.98);
}

ion-item.app-item.is-unread {
  border-left: 3px solid var(--app-accent);
}

/* THUMBNAIL */

.thumb {
  width: 58px;
  height: 58px;
  margin: 0 13px 0 0;
  flex-shrink: 0;
  border-radius: 13px;
  overflow: hidden;
  background: var(--ion-color-light);
}

.thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.cover-fallback {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--app-accent);
  background: var(--app-accent-tint, rgba(128,128,128,.12));
  font-size: 25px;
}

/* TEXT */

.notif-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

ion-item.app-item h2 {
  margin: 0 0 7px;
  font-size: 14px;
  font-weight: 800;
  color: var(--ion-text-color);
}

.notif-message {
  margin: 0 0 9px;
  font-size: 12px;
  line-height: 1.5;
  color: var(--app-text-2);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* FOOTER */

.notif-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}

ion-item.app-item .notif-date {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 10px;
  color: var(--app-text-3);
}

.new-pill {
  padding: 4px 9px;
  border-radius: 20px;
  background: var(--app-accent);
  color: white;
  font-size: 10px;
  font-weight: 800;
}

.unread-dot {
  width: 8px;
  height: 8px;
  flex-shrink: 0;
  border-radius: 50%;
  background: var(--app-accent);
}

.arrow-icon {
  font-size: 16px;
  color: var(--app-text-3);
  margin-left: 8px;
}

/* MOBILE */

@media (max-width: 360px) {
  .app-wrap {
    padding: 14px 12px 25px;
  }

  .thumb {
    width: 48px;
    height: 48px;
  }

  ion-item.app-item {
    --padding-start: 9px;
    --padding-end: 9px;
  }
}
</style>