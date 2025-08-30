<template>
  <div v-if="isLoading"><span class="loading loading-bars loading-xl"></span></div>
  <div v-else-if="friend && !isLoading" class="h-full flex flex-col">
    <!-- header -->
    <div class="flex gap-4 items-start mt-2 justify-between p-4 border-b-3 border-base-200 flex-shrink-0">
      <div class="text-sm flex items-center gap-2 cursor-pointer" @click="$router.back()">
        <Icon name="mdi:arrow-left" class="text-xl text-accent" />
        Назад
      </div>
      <div class="flex flex-col items-start gap-2">
        <div class="flex items-center gap-2">
          <div class="text-sm">Chat with</div>
          <div class="flex items-center justify-center bg-gray-300 size-8 rounded-full flex-shrink-0">
            <Icon name="mdi:account" class="text-2xl text-accent" />
          </div>
          <div class="font-medium line-clamp-1 break-all">{{ friend.username }}</div>
        </div>
        <div class="text-sm text-gray-500 text-right w-full line-clamp-1" v-if="userOnline">online</div>
      </div>
    </div>
    <!-- messages -->
    <div ref="messagesContainer" class="flex-1 flex flex-col items-start justify-start overflow-y-auto p-4 space-y-2">
      <div v-for="message in messages" :key="message.id" class="flex flex-col space-y-2 w-full">
        <!-- <div v-if="message.sender.id !== friend.id">{{ message.sender.username }}</div>
        <div v-if="message.sender.id === friend.id">{{ message.receiver.username }}</div>
        <div>{{ message.text }}</div> -->
        <div v-if="message.sender._id === friend.id || message.sender.id === friend.id">
          <div class="font-medium">
            {{ message.sender.username }}
            <span class="text-xs text-gray-500">@ {{ dayjs(message.createdAt).format('DD.MM.YYYY HH:mm') }}</span>
          </div>
          <div class="bg-accent p-2 rounded-lg text-white rounded-tl-none w-fit">{{ message.text }}</div>
        </div>
        <div v-else class="text-right">
          <div class="font-medium">
            <span class="text-xs text-gray-500">{{ dayjs(message.createdAt).format('DD.MM.YYYY HH:mm') }} @ </span>
            you
          </div>
          <div class="bg-success p-2 rounded-lg rounded-tr-none w-fit justify-self-end text-black">
            {{ message.text }}
          </div>
        </div>
      </div>
    </div>
    <!-- input -->
    <div class="border-t-3 border-base-200 py-4 flex items-center gap-2 w-full">
      <input
        type="text"
        placeholder="Ваше сообщение..."
        class="input w-full"
        v-model="newMessageText"
        @keyup.enter="sendMessageHandler"
      />
      <button
        class="btn btn-outline btn-primary"
        @click="sendMessageHandler"
        :disabled="!newMessageText.trim()"
        :class="{ 'opacity-50': !newMessageText.trim() }"
      >
        <Icon name="mdi:send" class="text-2xl text-primary" />
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
  import dayjs from 'dayjs';

  const route = useRoute();
  const { getFriends } = useFriendsService();

  const {
    connect,
    disconnect,
    isConnected,
    sendMessage: sendSocketMessage,
    getMessages,
    onNewMessage,
    onMessagesHistory,
    socket,
  } = useSocket();

  const { getToken } = useToken();

  // Состояние компонента
  const isLoading = ref(true);
  const friend = ref<any>(null);
  const messages = ref<any[]>([]);
  const newMessageText = ref('');
  const messagesContainer = ref<HTMLElement | null>(null);

  // Получаем ID друга из роута
  const friendId = computed(() => route?.params?.friendId?.[0] as string);

  const userOnline = computed(() => {
    return friend.value?.isOnline;
  });

  // Функция прокрутки вниз
  const scrollToBottom = () => {
    nextTick(() => {
      if (messagesContainer.value) {
        messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight;
      }
    });
  };

  // Отправка сообщения
  const sendMessageHandler = () => {
    if (newMessageText.value.trim()) {
      sendSocketMessage({
        text: newMessageText.value,
        receiverId: friendId.value,
      });
      newMessageText.value = '';
    }
  };

  // Загрузка сообщений
  const loadMessages = () => {
    if (isConnected.value) {
      console.log('Запрашиваем сообщения для:', friendId.value);
      getMessages({ receiverId: friendId.value });
    }
  };

  // Загрузка данных друга
  const loadFriendData = async () => {
    try {
      const { data, error }: any = await getFriends();
      isLoading.value = true;
      console.log(data);
      if (error) {
        console.error(error);
      }
      const res = data?.friends.find((friend: any) => friend.id === friendId.value);
      console.log(res);
      friend.value = res;
    } catch (error) {
      console.error('Ошибка загрузки данных друга:', error);
    } finally {
      isLoading.value = false;
    }
  };

  onMounted(async () => {
    await loadFriendData();

    const token = await getToken();
    if (token) {
      connect(token);

      // Ждем подключения
      watch(
        () => isConnected.value,
        (newVal) => {
          if (newVal) {
            console.log('Сокет подключен');

            // СНАЧАЛА подписываемся на события
            if (socket.value) {
              socket.value.on('newMessage', (message: any) => {
                console.log('Новое сообщение:', message);
                messages.value.push(message);
                scrollToBottom();
              });

              socket.value.on('messagesHistory', (data: any[]) => {
                console.log('HISTORY получены:', data);
                messages.value = data;
                scrollToBottom();
              });
            }

            // ПОТОМ запрашиваем сообщения
            setTimeout(() => {
              loadMessages();
            }, 100); // Небольшая задержка чтобы подписка успела сработать
          }
        },
        { immediate: true }
      );
    }
  });

  onUnmounted(() => {
    disconnect();
  });
</script>

<style></style>
