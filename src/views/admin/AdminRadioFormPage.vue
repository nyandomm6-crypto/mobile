<template>
  <ion-page>
    <ion-header class="ion-no-border app-header">
      <ion-toolbar>
        <ion-buttons slot="start"><ion-back-button default-href="/admin/radios" text="" /></ion-buttons>
        <ion-title>{{ isEdit ? 'Modifier la radio' : 'Ajouter une radio' }}</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="app-content">
      <div class="app-wrap">
        <LoadingComponent v-if="loading" />
        <template v-else>
          <ion-list lines="none" class="app-fields">
            <ion-item class="app-field"><ion-input v-model="form.titre" label="Titre *" label-placement="stacked" :maxlength="100" /></ion-item>
            <ion-item class="app-field"><ion-textarea v-model="form.description" label="Description" label-placement="stacked" :rows="3" :maxlength="500" /></ion-item>
            <ion-item class="app-field"><ion-input v-model="form.streamUrl" type="url" label="URL du flux audio *" label-placement="stacked" placeholder="https://…" /></ion-item>
            <ion-item class="app-field">
              <ion-select v-model="form.categorieId" label="Catégorie *" label-placement="stacked" placeholder="Choisir">
                <ion-select-option v-for="c in categories" :key="c.id" :value="c.id">{{ c.nom }}</ion-select-option>
              </ion-select>
            </ion-item>
            <ion-item class="app-field"><ion-input v-model="form.pays" label="Pays *" label-placement="stacked" /></ion-item>
            <ion-item class="app-field"><ion-toggle v-model="form.actif">Radio active (publiée)</ion-toggle></ion-item>
          </ion-list>

          <div class="upload">
            <p class="app-muted">Logo / image {{ isEdit ? '' : '*' }} (JPG, PNG, WebP — 2 Mo max)</p>
            <CachedImage v-if="preview" :url="preview" alt="Aperçu" class="upload-preview" />
            <input type="file" accept="image/png,image/jpeg,image/webp" @change="onFile" />
          </div>

          <p v-if="error" class="error-text">{{ error }}</p>
          <ion-button expand="block" class="btn btn-primary" :disabled="saving" @click="submit">
            {{ isEdit ? 'Enregistrer' : 'Publier la radio' }}
          </ion-button>
        </template>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { IonPage, IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton, IonButton, IonContent, IonList, IonItem, IonInput, IonTextarea, IonSelect, IonSelectOption, IonToggle, toastController, onIonViewWillEnter } from '@ionic/vue';
import LoadingComponent from '@/components/LoadingComponent.vue';
import CachedImage from '@/components/CachedImage.vue';
import { radioService } from '@/services/radio.service';
import { validateImage } from '@/services/storage.service';
import { apiError } from '@/services/api.service';
import { useRadio } from '@/composables/useRadio';

const route = useRoute();
const router = useRouter();
const { categories, loadCategories } = useRadio();

const isEdit = computed(() => !!route.params.id);
const loading = ref(false);
const saving = ref(false);
const error = ref('');
const file = ref<File | null>(null);
const preview = ref('');
const form = reactive({
  titre: '', description: '', streamUrl: '', categorieId: '', pays: '', actif: true,
  imageUrl: '', imagePath: '',
});

function reset() {
  if (preview.value.startsWith('blob:')) URL.revokeObjectURL(preview.value);
  Object.assign(form, { titre: '', description: '', streamUrl: '', categorieId: '', pays: '', actif: true, imageUrl: '', imagePath: '' });
  file.value = null;
  preview.value = '';
  error.value = '';
}

onIonViewWillEnter(async () => {
  reset();
  loading.value = true;
  try {
    await loadCategories();
    if (isEdit.value) {
      const r = await radioService.get(route.params.id as string, { fresh: true });
      Object.assign(form, {
        titre: r.titre, description: r.description ?? '', streamUrl: r.streamUrl, categorieId: r.categorieId,
        pays: r.pays, actif: r.actif, imageUrl: r.imageUrl, imagePath: r.imagePath,
      });
      preview.value = r.imageUrl;
    }
  } catch (e) {
    error.value = apiError(e);
  } finally {
    loading.value = false;
  }
});

function onFile(ev: Event) {
  const f = (ev.target as HTMLInputElement).files?.[0];
  if (!f) return;
  const problem = validateImage(f);
  if (problem) {
    error.value = problem;
    file.value = null;
    return;
  }
  error.value = '';
  file.value = f;
  if (preview.value.startsWith('blob:')) URL.revokeObjectURL(preview.value);
  preview.value = URL.createObjectURL(f);
}

function isHttpUrl(v: string) {
  try {
    const u = new URL(v);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

async function submit() {
  error.value = '';
  if (!form.titre.trim()) return void (error.value = 'Le titre est obligatoire.');
  if (!isHttpUrl(form.streamUrl.trim())) return void (error.value = 'L’URL du flux est invalide (http:// ou https://).');
  if (!form.categorieId) return void (error.value = 'Choisissez une catégorie.');
  if (!form.pays.trim()) return void (error.value = 'Le pays est obligatoire.');
  if (!isEdit.value && !file.value) return void (error.value = 'Sélectionnez une image.');

  saving.value = true;
  try {
    let { imageUrl, imagePath } = form;
    if (file.value) ({ imageUrl, imagePath } = await radioService.uploadLogo(file.value));
    const payload = {
      titre: form.titre.trim(), description: form.description.trim(), streamUrl: form.streamUrl.trim(),
      categorieId: form.categorieId, pays: form.pays.trim(), actif: form.actif, imageUrl, imagePath,
    };
    if (isEdit.value) await radioService.update(route.params.id as string, payload);
    else await radioService.create(payload);
    (await toastController.create({ message: isEdit.value ? 'Radio mise à jour' : 'Radio publiée', duration: 2000 })).present();
    router.replace('/admin/radios');
  } catch (e) {
    error.value = apiError(e);
  } finally {
    saving.value = false;
  }
}
</script>

<style scoped>
.upload {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--sp-3);
  padding: var(--sp-4);
  border-radius: var(--radius);
  background: var(--app-surface);
}

.upload-preview {
  width: 140px;
  height: 140px;
  object-fit: cover;
  border-radius: var(--radius);
}

.upload input[type='file'] {
  max-width: 100%;
  color: var(--app-text-2);
  font-size: var(--fs-sm);
}

.upload input[type='file']::file-selector-button {
  height: 40px;
  margin-right: var(--sp-3);
  padding: 0 var(--sp-4);
  border: 1px solid var(--app-border);
  border-radius: var(--radius-pill);
  background: transparent;
  color: var(--app-text);
  font-size: var(--fs-sm);
  font-weight: 700;
  cursor: pointer;
}
</style>
