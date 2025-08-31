<template>
  <div v-if="isLoading" class="h-full flex items-center justify-center">
    <span class="loading loading-bars loading-xl"></span>
  </div>
  <div v-else-if="group && !isLoading" class="h-full flex flex-col">
    <!-- header -->
    <div class="flex gap-4 items-start justify-between p-4 border-b-3 border-base-200 flex-shrink-0">
      <div class="text-sm flex items-center gap-2 cursor-pointer mt-1 flex-shrink-0" @click="$router.back()">
        <Icon name="mdi:arrow-left" class="text-xl text-accent" />
        Назад
      </div>
      <div class="flex flex-col items-start gap-2">
        <div class="flex items-center gap-2">
          <div class="text-sm">Chat with group ({{ group.memberCount }})</div>
          <div class="flex items-center justify-center bg-gray-300 size-8 rounded-full flex-shrink-0">
            <Icon name="mdi:account-group" class="text-2xl text-accent" />
          </div>
          <div class="font-medium line-clamp-1 break-all">{{ group.name }}</div>
        </div>
        <div class="text-sm text-gray-500 text-right w-full line-clamp-1" v-if="group.description">
          {{ group.description }}
        </div>
      </div>
    </div>
    <!-- messages -->
    <div ref="messagesContainer" class="flex-1 flex flex-col items-start justify-start overflow-y-auto p-4 space-y-2">
      <div v-for="message in messages" :key="message.id" class="flex flex-col space-y-2 w-full">
        <div v-if="message.sender._id !== currentUserId && message.sender.id !== currentUserId">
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
  <div v-else-if="notInGroup" class="h-full flex flex-col">
    <!-- header -->
    <div class="flex gap-4 items-start justify-between p-4 border-b-3 border-base-200 flex-shrink-0">
      <div class="text-sm flex items-center gap-2 cursor-pointer mt-1 flex-shrink-0" @click="$router.back()">
        <Icon name="mdi:arrow-left" class="text-xl text-accent" />
        Назад
      </div>
      <div class="flex flex-col items-start gap-2" v-if="groupInfo">
        <div class="flex items-center gap-2">
          <div class="flex items-center justify-center bg-gray-300 size-8 rounded-full flex-shrink-0">
            <Icon name="mdi:account-group" class="text-2xl text-accent" />
          </div>
          <div class="font-medium line-clamp-1 break-all">{{ groupInfo.name }}</div>
        </div>
        <div class="text-sm text-gray-500 text-right w-full line-clamp-1" v-if="groupInfo.description">
          {{ groupInfo.description }}
        </div>
      </div>
    </div>
    <div class="p-4 text-center" v-if="groupInfo?.isPublic">Это открытая группа, хотите вступить ?</div>
    <div class="p-4 flex items-center justify-center" v-if="groupInfo?.isPublic">
      <button class="btn btn-outline btn-primary" @click="joinGroupChat">Вступить</button>
    </div>
    <div class="p-4 text-center" v-if="groupInfo && !groupInfo.isPublic">Эта группа закрытая</div>
  </div>
</template>

<script lang="ts" setup>
  import dayjs from 'dayjs';
  import type { Group } from '../../../shared/types';

  const route = useRoute();
  const { getMyGroups } = useGroupsService();

  const {
    connect,
    disconnect,
    isConnected,
    sendMessage: sendSocketMessage,
    joinGroup,
    leaveGroup,
    getMessages,
    onNewMessage,
    onMessagesHistory,
    onGroupJoined,
    onGroupLeft,
    socket,
  } = useSocket();

  const { getToken } = useToken();

  // Состояние компонента
  const isLoading = ref(true);
  const group = ref<Group | null>(null);
  const messages = ref<any[]>([]);
  const newMessageText = ref('');
  const messagesContainer = ref<HTMLElement | null>(null);
  const currentUserId = ref<string | null>(null);
  const notInGroup = ref(false);
  const groupInfo = ref<Group | null>(null);
  // Получаем ID группы из роута
  const groupId = computed(() => route?.params?.groupId?.[0] as string);

  // Функция прокрутки вниз
  const scrollToBottom = () => {
    nextTick(() => {
      if (messagesContainer.value) {
        messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight;
      }
    });
  };

  // Отправка сообщения в группу
  const sendMessageHandler = () => {
    if (newMessageText.value.trim()) {
      const messageData = {
        text: newMessageText.value,
        groupId: groupId.value,
      };
      console.log('Отправляем сообщение в группу:', messageData);
      sendSocketMessage(messageData);
      newMessageText.value = '';
    }
  };

  // Загрузка сообщений группы
  const loadGroupMessages = () => {
    if (isConnected.value) {
      console.log('Запрашиваем сообщения для группы:', groupId.value);
      getMessages({ groupId: groupId.value });
    }
  };

  // Присоединение к группе
  const joinGroupChat = () => {
    if (isConnected.value) {
      console.log('Присоединяемся к группе:', groupId.value);
      joinGroup(groupId.value);
      notInGroup.value = false;
      groupInfo.value = null;
      loadGroupData();
      loadGroupMessages();
      scrollToBottom();
    }
  };

  // Загрузка данных группы
  const loadGroupData = async () => {
    try {
      const { data, error } = await getMyGroups();
      isLoading.value = true;
      console.log('Данные групп:', data);
      if (error) {
        console.error(error);
      }
      if (data) {
        const res = data.groups.find((group) => group.id === groupId.value);
        if (!res) {
          console.log('Группа не найдена');
          notInGroup.value = true;
          const info = await useGroupsService().getGroupInfo(groupId.value);
          console.log('Информация о группe:', info.data);
          groupInfo.value = info.data;
          return;
        }
        console.log('Найденная группа:', res);
        group.value = res;

        // Получаем ID текущего пользователя из сессии
        const { session } = useUserSession();
        currentUserId.value = session.value?.user?.id || (session.value?.user as any)?._id;
        console.log('ID текущего пользователя:', currentUserId.value);
      }
    } catch (error) {
      console.error('Ошибка загрузки данных группы:', error);
    } finally {
      isLoading.value = false;
    }
  };

  onMounted(async () => {
    await loadGroupData();

    const token = await getToken();
    if (token) {
      connect(token);

      // Ждем подключения
      watch(
        () => isConnected.value,
        (newVal) => {
          if (newVal) {
            console.log('Сокет подключен для группы');

            // СНАЧАЛА подписываемся на события
            if (socket.value) {
              // Новое сообщение в группе
              socket.value.on('newMessage', (message: any) => {
                console.log('🔥 Получено новое сообщение:', message);
                console.log('🔥 Текущая группа:', groupId.value);
                console.log('🔥 ID группы в сообщении:', message.group?.id || message.group?._id);

                // Проверяем, что сообщение для этой группы (используем message.group.id)
                const messageGroupId = message.group?.id || message.group?._id;
                if (messageGroupId === groupId.value) {
                  console.log('✅ Добавляем сообщение в список');
                  messages.value.push(message);
                  scrollToBottom();
                } else {
                  console.log('❌ Сообщение не для этой группы');
                }
              });

              // История сообщений группы
              socket.value.on('messagesHistory', (data: any[]) => {
                console.log('История сообщений группы получена:', data);
                messages.value = data;
                scrollToBottom();
              });

              // Успешное присоединение к группе
              socket.value.on('groupJoined', (data: any) => {
                console.log('Успешно присоединились к группе:', data);
              });

              // Покидание группы
              socket.value.on('groupLeft', (data: any) => {
                console.log('Покинули группу:', data);
              });
            }

            // ПОТОМ запрашиваем сообщения (joinGroup убираем - уже член группы)
            setTimeout(() => {
              loadGroupMessages();
            }, 100); // Небольшая задержка чтобы подписка успела сработать
          }
        },
        { immediate: true }
      );
    }
  });

  onUnmounted(() => {
    // Просто отключаемся от сокета (не покидаем группу)
    disconnect();
  });
</script>

<style></style>
