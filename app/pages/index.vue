<template>
  <div class="flex flex-col h-full">
    <div role="tablist" class="tabs tabs-box">
      <a role="tab" class="tab w-1/2" :class="{ 'tab-active': activeTab === 'friends' }" @click="activeTab = 'friends'"
        >Друзья</a
      >
      <a role="tab" class="tab w-1/2" :class="{ 'tab-active': activeTab === 'groups' }" @click="activeTab = 'groups'"
        >Группы</a
      >
    </div>
    <div class="mt-8 flex flex-col h-full">
      <FriendsList v-if="activeTab === 'friends'" />
      <GroupsList v-if="activeTab === 'groups'" />
      {{ messages }}
    </div>
  </div>
</template>
<script setup lang="ts">
  const { getToken } = useToken();
  // Используем socket composable
  const {
    isConnected,
    error,
    connect,
    sendMessage,
    onNewMessage,
    onMessagesHistory,
    onFriendStatusChanged,
    getMessages,
  } = useSocket();

  const activeTab = ref('friends');
  const messages = ref<any[]>([]);

  const token = ref<string | null>(null);

  onMounted(async () => {
    token.value = await getToken();

    if (!token.value) {
      console.error('Токен не найден');
      return;
    }
    connect(token.value as string);
    // Подписываемся на события
    onNewMessage((message) => {
      messages.value.push(message);
    });

    onMessagesHistory((history) => {
      messages.value = history;
    });
  });
</script>
