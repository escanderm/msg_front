<template>
  <div class="border-3 border-base-200 rounded-xl p-4 flex flex-col gap-2 flex-1">
    <div v-for="friend in FriendsList" :key="friend.id" @click="navigateTo(`/chat/${friend.id}`)">
      <div class="flex items-center gap-2">
        <div class="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center">
          <Icon name="mdi:account" class="text-2xl text-accent" :class="{ '!text-primary': friend.isOnline }" />
        </div>
        <div class="ml-2">{{ friend.username }}</div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
  const { user } = useUserSession();
  const { getFriends } = useFriendsService();

  interface Friend {
    id: string;
    username: string;
    isOnline: boolean;
  }

  const friends = ref<Friend[]>([]);
  const FriendsList = computed(() => {
    return friends.value.sort((a, b) => {
      // Онлайн пользователи (true) идут первыми
      if (a.isOnline && !b.isOnline) return -1;
      if (!a.isOnline && b.isOnline) return 1;
      // Если статус одинаковый, сортируем по имени
      return a.username.localeCompare(b.username);
    });
  });

  const getFriendsData = async () => {
    const { data, error }: any = await getFriends();
    if (error) {
      console.error(error);
    }
    friends.value = data?.friends;
  };

  onMounted(async () => {
    await getFriendsData();
  });
</script>

<style></style>
