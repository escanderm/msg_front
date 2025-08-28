<template>
  <div
    role="alert"
    class="alert alert-top border border-info absolute top-4 mx-4 w-11/12 s left-0 z-10"
    v-if="showAlert"
  >
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" class="stroke-info h-6 w-6 shrink-0">
      <path
        stroke-linecap="round"
        stroke-linejoin="round"
        stroke-width="2"
        d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
      ></path>
    </svg>
    <span @click="actionClick">{{ alertMessage }}</span>
    <div>
      <button class="btn btn-sm" @click="clearAlert"><Icon name="mdi:close" class="text-xl" /></button>
    </div>
  </div>
</template>

<script lang="ts" setup>
  import { useAppStore } from '~/stores/AppModule';

  const store = useAppStore();
  const showAlert = computed(() => store.showAlert);
  const alertData = computed(() => store.alertMessage);

  const alertMessage = computed(() => {
    if (alertData.value) {
      console.log(alertData.value);
      return `Новое сообщение от ${alertData.value.sender.username}`;
    }
    return '';
  });

  const clearAlert = () => {
    store.showAlert = false;
    store.alertMessage = null;
  };

  const actionClick = () => {
    console.log('actionClick');
    navigateTo(`/chat/${alertData.value.sender.id}`);
    clearAlert();
  };
</script>

<style></style>
