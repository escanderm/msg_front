<template>
  <div v-if="isLoading" class="h-full flex items-center justify-center">
    <span class="loading loading-bars loading-xl"></span>
  </div>
  <div v-else-if="user && !isLoading" class="h-full flex flex-col">
    <!-- header -->
    <div class="flex gap-4 items-start mt-2 justify-between p-4 border-b-3 border-base-200 flex-shrink-0">
      <div class="text-sm flex items-center gap-2 cursor-pointer" @click="$router.back()">
        <Icon name="mdi:arrow-left" class="text-xl text-accent" />
        Назад
      </div>
      <div class="flex flex-col items-start gap-2">
        <div class="flex items-center gap-2">
          <div class="text-sm">Profile</div>
          <div class="flex items-center justify-center bg-gray-300 size-8 rounded-full flex-shrink-0">
            <Icon name="mdi:account" class="text-2xl text-accent" />
          </div>
          <div class="font-medium line-clamp-1 break-all">{{ user.username }}</div>
        </div>
      </div>
    </div>
    <!-- messages -->
  </div>
</template>

<script lang="ts" setup>
  const isLoading = ref(false);
  const user = ref({
    username: 'John Doe',
    avatar: 'https://via.placeholder.com/150',
  });
</script>

<style></style>
