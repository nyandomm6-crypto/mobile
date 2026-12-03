<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start"><ion-back-button default-href="/admin/radios" /></ion-buttons>
        <ion-title>{{ isEdit ? 'Modifier la radio' : 'Ajouter une radio' }}</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <LoadingComponent v-if="loading" />
      <template v-else>
        <ion-list lines="none">
          <ion-item><ion-input v-model="form.titre" label="Titre *" label-placement="stacked" :maxlength="100" /></ion-item>
          <ion-item><ion-textarea v-model="form.description" label="Description" label-placement="stacked" :rows="3" :maxlength="500" /></ion-item>
          <ion-item><ion-input v-model="form.streamUrl" type="url" label="URL du flux audio *" label-placement="stacked" placeholder="https://…" /></ion-item>
          <ion-item>
            <ion-select v-model="form.categorieId" label="Catégorie *" label-placement="stacked" placeholder="Choisir">
              <ion-select-option v-for="c in categories" :key="c.id" :value="c.id">{{ c.nom }}</ion-select-option>
            </ion-select>
          </ion-item>
          <ion-item><ion-input v-model="form.pays" label="Pays *" label-placement="stacked" /></ion-item>
          <ion-item><ion-toggle v-model="form.actif">Radio active (publiée)</ion-toggle></ion-item>
        </ion-list>

        <div class="ion-padding-top">
          <p style="margin: 0 0 8px; color: var(--ion-color-medium)">
            Image {{ isEdit ? '' : '*' }} : collez une URL, ou choisissez un fichier (JPG, PNG, WebP — 2 Mo max).
          </p>
          <ion-item lines="none">
            <ion-input
              v-model="form.imageUrl"
              label="URL de l'image"
              label-placement="stacked"
              placeholder="https://exemple.com/logo.png"
              @ionInput="onUrlInput"
            />
          </ion-item>
          <img v-if="preview" :src="preview" alt="Aperçu" style="width: 140px; height: 140px; object-fit: cover; border-radius: 12px; display: block; margin: 8px 0" />
          <input type="file" accept="image/png,image/jpeg,image/webp" @change="onFile" />
          <p style="margin: 6px 0 0; font-size: 0.78rem; color: var(--ion-color-medium)">
            Si un fichier est choisi, il remplace l’URL.
          </p>
        </div>

        <p v-if="error" class="error-text" style="margin-left: 0">{{ error }}</p>
        <ion-button expand="block" class="ion-margin-top" :disabled="saving" @click="submit">
          {{ isEdit ? 'Enregistrer' : 'Publier la radio' }}
        </ion-button>
      </template>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { IonPage, IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton, IonButton, IonContent, IonList, IonItem, IonInput, IonTextarea, IonSelect, IonSelectOption, IonToggle, toastController, onIonViewWillEnter } from '@ionic/vue';
import LoadingComponent from '@/components/LoadingComponent.vue';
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
      const r = await radioService.get(route.params.id as string);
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
  preview.value = URL.createObjectURL(f);
}

/** Aperçu immédiat quand on colle une URL (sans fichier sélectionné). */
function onUrlInput() {
  if (!file.value) preview.value = form.imageUrl.trim();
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
  const imageUrl = form.imageUrl.trim();
  // Une image est requise sous forme d'URL valide, de fichier, ou déjà présente (édition).
  if (!file.value && !isHttpUrl(imageUrl) && !form.imagePath) {
    return void (error.value = 'Ajoutez une image : collez une URL valide ou choisissez un fichier.');
  }

  saving.value = true;
  try {
    let finalImageUrl = imageUrl;
    let finalImagePath = form.imagePath;
    if (file.value) {
      const uploaded = await radioService.uploadLogo(file.value);
      finalImageUrl = uploaded.imageUrl;
      finalImagePath = uploaded.imagePath;
    }
    const payload = {
      titre: form.titre.trim(), description: form.description.trim(), streamUrl: form.streamUrl.trim(),
      categorieId: form.categorieId, pays: form.pays.trim(), actif: form.actif,
      imageUrl: finalImageUrl, imagePath: finalImagePath,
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
