<template>
  <div v-if="isLoading">Loading...</div>
  <div v-else-if="group && !isLoading" class="h-full flex flex-col">
    <!-- header -->
    <div class="flex gap-4 items-start justify-between p-4 border-b-3 border-base-200">
      <div class="text-sm flex items-center gap-2 cursor-pointer mt-1 flex-shrink-0" @click="$router.back()">
        <Icon name="mdi:arrow-left" class="text-xl text-accent" />
        Назад
      </div>
      <div class="flex flex-col items-start gap-2">
        <div class="flex items-center gap-2">
          <div class="text-sm">Chat with group ({{ group.memberCount }})</div>
          <div class="flex items-center justify-center bg-gray-300 size-8 rounded-full">
            <Icon name="mdi:account-group" class="text-2xl text-accent" />
          </div>
          <div class="font-medium line-clamp-1">{{ group.name }}</div>
        </div>
        <div class="text-sm text-gray-500 text-right w-full line-clamp-1">{{ group.description }}</div>
      </div>
    </div>
    <!-- messages -->
    <div class="flex-1 flex items-center justify-center">CHAT</div>
    <!-- input -->
    <div class="border-t-3 border-base-200 py-4 flex items-center gap-2 w-full">
      <input type="text" placeholder="Ваше сообщение..." class="input w-full" v-model="newMessage" />
      <button
        class="btn btn-outline btn-primary"
        @click="sendMessage"
        :disabled="!newMessage.trim()"
        :class="{ 'opacity-50': !newMessage.trim() }"
      >
        <Icon name="mdi:send" class="text-2xl text-primary" />
      </button>
    </div>
  </div>
</template>

<script lang="ts" setup>
  const { getMyGroups } = useGroupsService();

  const groupId = useRoute().params.groupId as string;
  const newMessage = ref('');

  const sendMessage = () => {
    newMessage.value = '';
  };

  const isLoading = ref(false);
  const group = ref<{
    id: string;
    name: string;
    description?: string;
    isPublic: boolean;
    memberCount: number;
  } | null>(null);

  const getGroupById = async () => {
    const { data, error }: any = await getMyGroups();
    isLoading.value = true;
    if (error) {
      console.error(error);
    }
    const res = data?.groups.find((group: any) => group.id === groupId[0]);
    group.value = res;
    isLoading.value = false;
  };

  onMounted(async () => {
    await getGroupById();
  });
</script>

<style></style>
