<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start"><ion-back-button default-href="/admin" text="" /></ion-buttons>
        <ion-title>Importer des radios</ion-title>
        <ion-buttons slot="end">
          <ion-button aria-label="Rafraîchir" :disabled="loading" @click="init">
            <ion-icon slot="icon-only" :icon="refreshOutline" />
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <div class="wrap">
        <p class="intro">
          Ajoutez des radios sans saisie manuelle : catalogue intégré ou recherche dans
          l’annuaire public <strong>Radio Browser</strong>.
        </p>

        <ion-segment v-model="tab" class="main-segment">
          <ion-segment-button value="browser"><ion-label>Radio Browser</ion-label></ion-segment-button>
          <ion-segment-button value="catalog"><ion-label>Catalogue</ion-label></ion-segment-button>
        </ion-segment>

        <!-- Catégories -->
        <div v-if="!categories.length" class="banner warn">
          <span>Aucune catégorie n’existe encore.</span>
          <ion-button size="small" fill="outline" @click="createCategories">Créer les catégories</ion-button>
        </div>

        <div class="settings">
          <ion-item lines="none">
            <ion-select v-model="categorieId" label="Catégorie" label-placement="stacked" interface="popover" :disabled="autoCategory">
              <ion-select-option v-for="c in categories" :key="c.id" :value="c.id">{{ c.nom }}</ion-select-option>
            </ion-select>
          </ion-item>
          <ion-item lines="none">
            <ion-toggle v-model="autoCategory">Déduire des tags</ion-toggle>
          </ion-item>
        </div>

        <p v-if="error" class="banner error">{{ error }}</p>
        <p v-if="info" class="banner success">{{ info }}</p>
        <div v-if="importing" class="banner info">
          <ion-spinner name="dots" />
          <span>Import en cours… {{ importing }} restante{{ importing > 1 ? 's' : '' }}</span>
        </div>

        <!-- ══════════ RADIO BROWSER ══════════ -->
        <section v-if="tab === 'browser'">
          <ion-segment v-model="mode" class="sub-segment">
            <ion-segment-button value="name"><ion-label>Nom</ion-label></ion-segment-button>
            <ion-segment-button value="country"><ion-label>Pays</ion-label></ion-segment-button>
            <ion-segment-button value="tag"><ion-label>Genre</ion-label></ion-segment-button>
          </ion-segment>

          <ion-searchbar
            v-if="mode === 'name'"
            v-model="query"
            placeholder="Nom d’une radio…"
            :debounce="0"
            :disabled="loading"
            @keyup.enter="search"
          />

          <ion-item v-else-if="mode === 'country'" lines="none">
            <ion-select v-model="country" label="Pays" label-placement="stacked" interface="popover" :disabled="loading">
              <ion-select-option v-for="c in COUNTRIES" :key="c" :value="c">{{ c }}</ion-select-option>
            </ion-select>
          </ion-item>

          <ion-item v-else lines="none">
            <ion-select v-model="tag" label="Genre" label-placement="stacked" interface="popover" :disabled="loading">
              <ion-select-option v-for="g in GENRES" :key="g" :value="g">{{ g }}</ion-select-option>
            </ion-select>
          </ion-item>

          <div class="actions">
            <ion-button size="small" :disabled="loading" @click="search">
              <ion-icon slot="start" :icon="searchOutline" />Rechercher
            </ion-button>
            <ion-button size="small" fill="outline" :disabled="loading" @click="loadTopClick">Top clics</ion-button>
            <ion-button size="small" fill="outline" :disabled="loading" @click="loadTopVote">Top votes</ion-button>
          </div>

          <div v-if="loading" class="center"><ion-spinner name="crescent" /></div>
          <p v-else-if="!stations.length" class="empty">Aucune station. Lancez une recherche.</p>

          <ion-list v-else lines="none" class="station-list">
            <ion-item v-for="s in stations" :key="s.stationuuid" :detail="false">
              <ion-thumbnail slot="start"><img :src="stationImage(s)" alt="" loading="lazy" @error="onImgError" /></ion-thumbnail>
              <ion-label class="ion-text-wrap">
                <h2>{{ s.name }}</h2>
                <p>{{ s.country || 'Pays inconnu' }}<span v-if="s.tags"> · {{ shortTags(s.tags) }}</span></p>
                <p class="meta">
                  {{ s.codec || '—' }}<span v-if="s.bitrate"> · {{ s.bitrate }} kbps</span>
                  <span v-if="!isPlayable(s)" class="warn"> · flux indisponible</span>
                </p>
              </ion-label>
              <ion-button
                slot="end"
                size="small"
                :disabled="!isPlayable(s) || isImportedBrowser(s) || importing > 0"
                @click="importBrowser(s)"
              >
                {{ isImportedBrowser(s) ? 'Importée' : 'Importer' }}
              </ion-button>
            </ion-item>
          </ion-list>
        </section>

        <!-- ══════════ CATALOGUE INTÉGRÉ ══════════ -->
        <section v-else>
          <ion-searchbar v-model="catalogQuery" placeholder="Filtrer le catalogue…" :debounce="0" />
          <ion-item lines="none">
            <ion-select v-model="catalogCountry" label="Pays" label-placement="stacked" interface="popover">
              <ion-select-option v-for="c in catalogCountries" :key="c" :value="c">{{ c }}</ion-select-option>
            </ion-select>
          </ion-item>

          <div class="actions">
            <ion-button size="small" fill="outline" :disabled="importing > 0 || !catalogFiltered.length" @click="importBatch(8)">
              <ion-icon slot="start" :icon="cloudDownloadOutline" />Importer les 8 premières
            </ion-button>
          </div>

          <p v-if="!catalogFiltered.length" class="empty">Aucune radio ne correspond au filtre.</p>

          <ion-list v-else lines="none" class="station-list">
            <ion-item v-for="s in catalogFiltered" :key="s.id" :detail="false">
              <ion-thumbnail slot="start"><img :src="FALLBACK_LOGO" alt="" /></ion-thumbnail>
              <ion-label class="ion-text-wrap">
                <h2>{{ s.titre }}</h2>
                <p>{{ s.pays }} · {{ categoryName(s.categorieId) || s.categorieId }}</p>
                <p class="meta">
                  <span :class="isSecureStream(s.streamUrl) ? 'ok' : 'warn'">
                    {{ isSecureStream(s.streamUrl) ? 'HTTPS' : 'HTTP (natif)' }}
                  </span>
                </p>
              </ion-label>
              <ion-button
                slot="end"
                size="small"
                :disabled="isImportedUrl(s.streamUrl) || importing > 0"
                @click="importCatalog(s)"
              >
                {{ isImportedUrl(s.streamUrl) ? 'Importée' : 'Importer' }}
              </ion-button>
            </ion-item>
          </ion-list>
        </section>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton, IonButton, IonIcon,
  IonContent, IonSegment, IonSegmentButton, IonLabel, IonSearchbar, IonSelect, IonSelectOption,
  IonItem, IonList, IonThumbnail, IonSpinner, IonToggle, toastController, onIonViewWillEnter,
} from '@ionic/vue';
import { cloudDownloadOutline, refreshOutline, searchOutline } from 'ionicons/icons';
import { useRadio } from '@/composables/useRadio';
import { radioService } from '@/services/radio.service';
import { apiError } from '@/services/api.service';
import {
  radioBrowser, GENRES, COUNTRIES, isPlayable, stationImage, toRadioInput,
  categoryForTags, streamKey, FALLBACK_LOGO,
  type RbStation,
} from '@/services/radiobrowser.service';
import { DIRECT_STATIONS, directToRadioInput, isSecureStream, type DirectStation } from '@/data/directStreams';

const { categories, radios, categoryName, loadCategories, loadRadios } = useRadio();

const tab = ref('browser');
const mode = ref('name');
const query = ref('');
const country = ref<string>('Madagascar');
const tag = ref<string>('pop');

const stations = ref<RbStation[]>([]);
const loading = ref(false);
const error = ref('');
const info = ref('');
const importing = ref(0);

const categorieId = ref('musique');
const autoCategory = ref(true);
const imported = ref<Record<string, boolean>>({});
const existingUrls = ref<string[]>([]);

const catalogQuery = ref('');
const catalogCountry = ref('Tous');

const catalogCountries = computed(() => ['Tous', ...Array.from(new Set(DIRECT_STATIONS.map((s) => s.pays)))]);
const catalogFiltered = computed<DirectStation[]>(() => {
  const q = catalogQuery.value.trim().toLowerCase();
  return DIRECT_STATIONS.filter((s) => {
    if (catalogCountry.value !== 'Tous' && s.pays !== catalogCountry.value) return false;
    return !q || [s.titre, s.pays, s.categorieId].some((v) => v.toLowerCase().includes(q));
  });
});

const categoryIds = computed(() => categories.value.map((c) => c.id));

function onImgError(event: Event) {
  const img = event.target as HTMLImageElement;
  img.onerror = null;
  img.src = FALLBACK_LOGO;
}

function shortTags(tags: string): string {
  return tags.split(',').map((t) => t.trim()).filter(Boolean).slice(0, 3).join(', ');
}

function isImportedUrl(url: string): boolean {
  return existingUrls.value.includes(streamKey(url));
}

function isImportedBrowser(s: RbStation): boolean {
  return !!imported.value[s.stationuuid] || isImportedUrl(s.url_resolved || s.url);
}

function resolveCategory(preferred: string): string {
  if (!autoCategory.value) return categorieId.value;
  return categoryIds.value.includes(preferred) ? preferred : (categoryIds.value[0] ?? 'musique');
}

async function toast(message: string) {
  (await toastController.create({ message, duration: 2200, position: 'top' })).present();
}

async function createCategories() {
  error.value = '';
  try {
    await radioService.seedCategories();
    await loadCategories();
    if (!categoryIds.value.includes(categorieId.value)) categorieId.value = categoryIds.value[0] ?? 'musique';
    info.value = 'Catégories créées.';
  } catch (e) {
    error.value = apiError(e);
  }
}

async function loadExisting() {
  await loadRadios();
  existingUrls.value = radios.value.map((r) => streamKey(r.streamUrl));
}

async function init() {
  error.value = '';
  info.value = '';
  try {
    await loadCategories();
    if (!categories.value.length) await createCategories();
    if (!categoryIds.value.includes(categorieId.value)) categorieId.value = categoryIds.value[0] ?? 'musique';
    await loadExisting();
    if (!stations.value.length) await loadTopClick();
  } catch (e) {
    error.value = apiError(e);
  }
}

async function search() {
  loading.value = true;
  error.value = '';
  try {
    const q = query.value.trim();
    if (mode.value === 'country') stations.value = await radioBrowser.byCountry(country.value, 40);
    else if (mode.value === 'tag') stations.value = await radioBrowser.byTag(tag.value, 40);
    else if (q) stations.value = await radioBrowser.byName(q, 40);
    else await loadTopClick();
  } catch (e) {
    error.value = apiError(e);
  } finally {
    loading.value = false;
  }
}

async function loadTopClick() {
  loading.value = true;
  error.value = '';
  try {
    stations.value = await radioBrowser.topClick(40);
  } catch (e) {
    error.value = apiError(e);
  } finally {
    loading.value = false;
  }
}

async function loadTopVote() {
  loading.value = true;
  error.value = '';
  try {
    stations.value = await radioBrowser.topVote(40);
  } catch (e) {
    error.value = apiError(e);
  } finally {
    loading.value = false;
  }
}

async function importBrowser(s: RbStation, silent = false): Promise<boolean> {
  const key = streamKey(s.url_resolved || s.url);
  if (isImportedBrowser(s)) return false;
  try {
    const category = resolveCategory(categoryForTags(s.tags, categoryIds.value));
    await radioService.create(toRadioInput(s, category), { notify: false });
    imported.value[s.stationuuid] = true;
    existingUrls.value = [...existingUrls.value, key];
    info.value = `« ${s.name} » importée.`;
    if (!silent) await toast(`${s.name} ajoutée`);
    return true;
  } catch (e) {
    error.value = apiError(e);
    return false;
  }
}

async function importCatalog(s: DirectStation, silent = false): Promise<boolean> {
  if (isImportedUrl(s.streamUrl)) return false;
  try {
    const category = resolveCategory(s.categorieId);
    await radioService.create(directToRadioInput({ ...s, categorieId: category }), { notify: false });
    existingUrls.value = [...existingUrls.value, streamKey(s.streamUrl)];
    info.value = `« ${s.titre} » importée.`;
    if (!silent) await toast(`${s.titre} ajoutée`);
    return true;
  } catch (e) {
    error.value = apiError(e);
    return false;
  }
}

async function importBatch(limit: number) {
  const todo = catalogFiltered.value.filter((s) => !isImportedUrl(s.streamUrl)).slice(0, limit);
  if (!todo.length) return;
  error.value = '';
  importing.value = todo.length;
  let done = 0;
  for (const s of todo) {
    const ok = await importCatalog(s, true);
    if (ok) done += 1;
    importing.value -= 1;
  }
  info.value = `${done} radio${done > 1 ? 's' : ''} importée${done > 1 ? 's' : ''}.`;
  await toast(`${done} radio${done > 1 ? 's' : ''} importée${done > 1 ? 's' : ''}`);
}

onIonViewWillEnter(init);
</script>

<style scoped>
.wrap {
  max-width: 720px;
  margin: 0 auto;
  padding-bottom: 24px;
}

.intro {
  margin: 0 2px 12px;
  font-size: 0.9rem;
  color: var(--ion-color-medium);
}

.main-segment,
.sub-segment {
  margin-bottom: 8px;
}

.settings {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4px 12px;
  margin: 4px 0 8px;
}

.settings ion-item {
  --background: transparent;
  --padding-start: 0;
  --inner-padding-end: 0;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 8px 2px 12px;
}

.banner {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  margin: 8px 2px;
  padding: 10px 12px;
  border-radius: 10px;
  font-size: 0.88rem;
}

.banner.warn { background: rgba(255, 196, 9, 0.14); color: var(--ion-color-warning-shade); }
.banner.error { background: rgba(235, 68, 90, 0.12); color: var(--ion-color-danger); }
.banner.success { background: rgba(45, 211, 111, 0.14); color: var(--ion-color-success-shade); }
.banner.info { background: rgba(56, 128, 255, 0.12); color: var(--ion-color-primary); }

.center { display: grid; place-items: center; padding: 24px 0; }
.empty { text-align: center; color: var(--ion-color-medium); padding: 20px 0; }

.station-list { background: transparent; padding: 0; }
.station-list ion-item {
  --padding-start: 8px;
  --inner-padding-end: 8px;
  margin-bottom: 6px;
  border-radius: 10px;
}

.station-list h2 { font-size: 0.98rem; font-weight: 700; }
.station-list p { font-size: 0.8rem; color: var(--ion-color-medium); margin: 2px 0 0; }
.station-list .meta { font-size: 0.75rem; }
.station-list .warn { color: var(--ion-color-warning-shade); }
.station-list .ok { color: var(--ion-color-success-shade); font-weight: 600; }
.station-list ion-thumbnail { --size: 48px; width: 48px; height: 48px; }
.station-list ion-thumbnail img { border-radius: 8px; object-fit: cover; }
</style>
