<template>
  <div v-if="isLoading" class="h-full flex items-center justify-center">
    <span class="loading loading-bars loading-xl"></span>
  </div>
  <div v-else-if="!isLoading" class="h-full flex flex-col">
    <!-- header -->
    <div class="flex gap-4 items-center mt-2 justify-between p-4 border-b-3 border-base-200 flex-shrink-0">
      <!-- <div class="text-sm flex items-center gap-2 cursor-pointer" @click="$router.back()">
        <Icon name="mdi:arrow-left" class="text-xl text-accent" />
        Назад
      </div> -->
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

    <div class="h-full flex flex-col gap-4">
      <!-- groups -->
      <div class="flex-1 border border-base-300 rounded-xl p-4 overflow-y-auto">
        <div class="flex items-center justify-between mb-4">
          <div class="py-4 text-secondary">Все группы</div>
          <div onclick="my_modal_1.showModal()">
            <span class="text-sm text-gray-500">Создать группу</span>
            <button class="btn btn-outline btn-accent rounded-full ml-2">
              <Icon name="ph:plus-bold" class="text-lg text-accent" />
            </button>
          </div>
        </div>
        <div
          v-for="group in groups"
          :key="group.id"
          class="cursor-pointer flex w-full items-center gap-4 mb-4"
          @click="navigateTo(`/group/${group.id}`)"
        >
          <Icon name="mdi:account-group" class="text-2xl text-accent" />
          <div class="w-full flex-1">
            <div class="line-clamp-1 break-all">{{ group.name }}</div>
            <div class="text-sm text-gray-500 line-clamp-1 break-all">{{ group.description }}</div>
          </div>
          <div class="flex-shrink-0 text-sm text-gray-500 inline-block">
            {{ pluralize({ count: group.memberCount, text: 'участник' }) }}
          </div>
        </div>
      </div>
    </div>
  </div>
  <dialog id="my_modal_1" class="modal">
    <div class="modal-box">
      <!-- <h3 class="text-lg font-bold">Hello!</h3>
      <p class="py-4">Press ESC key or click the button below to close</p>
      <div class="modal-action">
        <form method="dialog">
          <!-- if there is a button in form, it will close the modal 
          <button class="btn">Close</button>
        </form>
      </div> -->
      <AddGroupModal @close="modalClose()" />
    </div>
  </dialog>
</template>

<script lang="ts" setup>
  import type { Group } from '../../../shared/types';

  const isLoading = ref(false);
  const { pluralize } = usePluralize();

  const modalClose = () => {
    // @ts-ignore
    my_modal_1.close();
  };

  const groups = ref<Group[]>([]);

  const getGroups = async () => {
    const { data, error } = await useGroupsService().getAllGroups();
    if (data && !error) {
      console.log(data.groups);
      groups.value = data.groups;
    }
  };

  onMounted(async () => {
    await getGroups();
  });
</script>

<style></style>
