<template>
  <div class="border-3 border-base-200 rounded-xl p-4 flex flex-col gap-2 flex-1">
    <div v-for="group in GroupsList" :key="group.id" @click="navigateTo(`/group/${group.id}`)">
      <div class="flex items-center gap-2">
        <div class="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center">
          <Icon name="mdi:account-group" class="text-2xl text-accent" />
        </div>
        <div class="ml-2">{{ group.name }}</div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
  import type { Group } from '../../shared/types';

  const { getMyGroups } = useGroupsService();

  const GroupsList = ref<Group[]>([]);

  const getGroupsData = async () => {
    const { data, error } = await getMyGroups();
    if (data && !error) {
      GroupsList.value = data.groups;
    }
  };

  onMounted(async () => {
    await getGroupsData();
  });
</script>

<style></style>
