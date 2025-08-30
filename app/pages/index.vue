<template>
  <div class="flex flex-col h-full">
    <div role="tablist" class="tabs tabs-box">
      <a
        role="tab"
        class="tab w-1/2"
        :class="{ 'tab-active': activeTab === 'friends' }"
        @click="store.activeTab = 'friends'"
        >Друзья</a
      >
      <a
        role="tab"
        class="tab w-1/2"
        :class="{ 'tab-active': activeTab === 'groups' }"
        @click="store.activeTab = 'groups'"
        >Группы</a
      >
    </div>
    <div class="mt-8 flex flex-col h-full">
      <FriendsList v-if="activeTab === 'friends'" />
      <GroupsList v-if="activeTab === 'groups'" />
    </div>
  </div>
</template>
<script setup lang="ts">
  import { useAppStore } from '~/stores/AppModule';

  const { getToken } = useToken();
  // Используем socket composable
  const { connect, onNewMessage, onMessagesHistory } = useSocket();

  const store = useAppStore();

  const activeTab = computed(() => store.activeTab);

  const token = ref<string | null>(null);

  onMounted(async () => {
    token.value = await getToken();

    if (!token.value) {
      console.error('Токен не найден');
      navigateTo('/logout');
      return;
    }
    connect(token.value as string);
    // Подписываемся на события
    onNewMessage((message) => {
      if (message.group) return;
      store.showAlert = true;
      store.alertMessage = message; //`Новое сообщение от ${message.sender.username}`;
    });

    // onMessagesHistory((history) => {
    //   messages.value = history;
    // });
  });
</script>
