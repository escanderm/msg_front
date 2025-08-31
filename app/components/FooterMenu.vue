<template>
  <div v-if="isLoggedIn" class="w-full px-4 py-2 items-center flex justify-between">
    <div class="w-full text-center">
      <NuxtLink to="/global">
        <Icon
          name="hugeicons:global-search"
          class="text-4xl text-gray-400"
          :class="{ '!text-gray-100 text-5xl': $route.fullPath === '/global' }"
        />
      </NuxtLink>
    </div>
    <div class="w-full text-center">
      <NuxtLink to="/">
        <Icon
          name="hugeicons:chatting-01"
          class="text-4xl text-gray-400"
          :class="{
            '!text-gray-100 text-5xl':
              $route.fullPath === '/' || $route.fullPath.startsWith('/chat/') || $route.fullPath.startsWith('/group/'),
          }"
        />
      </NuxtLink>
    </div>
    <div class="w-full text-center">
      <NuxtLink to="/settings">
        <Icon
          name="hugeicons:settings-02"
          class="text-4xl text-gray-400"
          :class="{ '!text-gray-100 text-5xl': $route.fullPath === '/settings' }"
        />
      </NuxtLink>
    </div>
  </div>
</template>

<script lang="ts" setup>
  import { useAppStore } from '~/stores/AppModule';
  const store = useAppStore();

  const isLoggedIn = computed(() => store.loggedIn);
</script>

<style></style>
