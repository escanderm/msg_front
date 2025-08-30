<template>
  <div v-if="isLoading" class="h-full flex items-center justify-center">
    <span class="loading loading-bars loading-xl"></span>
  </div>
  <div v-else-if="!isLoading" class="h-full flex flex-col">
    <!-- header -->
    <div class="flex gap-4 items-center mt-2 justify-between p-4 border-b-3 border-base-200 flex-shrink-0">
      <div class="text-sm flex items-center gap-2 cursor-pointer" @click="$router.back()">
        <Icon name="mdi:arrow-left" class="text-xl text-accent" />
        Назад
      </div>
      <div class="flex-1 flex items-center justify-center">
        <div class="font-medium text-2xl text-secondary">Весь мир</div>
      </div>
    </div>
    <!-- search -->
    <div class="py-4">
      <div class="input-group flex items-center gap-4 justify-between">
        <input type="text" placeholder="Поиск" class="input input-bordered flex-1" />
        <Icon name="mdi:magnify" class="text-4xl text-accent" />
      </div>
    </div>
    <!-- groups -->
  </div>
</template>

<script lang="ts" setup>
  const isLoading = ref(false);
</script>

<style></style>
