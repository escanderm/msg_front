<template>
  <div>
    <div class="text-xl font-bold text-primary">Новая группа</div>
    <fieldset class="fieldset">
      <legend class="fieldset-legend">Название группы</legend>
      <input
        type="text"
        class="input validator"
        required
        placeholder="Название"
        minlength="3"
        maxlength="50"
        v-model="fieldsData.name"
      />
      <p class="validator-hint">От 3 до 50 символов</p>
    </fieldset>
    <fieldset class="fieldset">
      <legend class="fieldset-legend">Описание группы</legend>
      <textarea
        class="textarea h-24 validator"
        placeholder="Описание..."
        maxlength="200"
        v-model="fieldsData.description"
      ></textarea>
      <p class="validator-hint">до 200 символов</p>
    </fieldset>
    <fieldset class="fieldset">
      <legend class="fieldset-legend">Публичность (в данный момент недоступно)</legend>
      <label class="label">
        <input
          type="checkbox"
          :checked="fieldsData.isPublic"
          class="toggle"
          @change="fieldsData.isPublic = !fieldsData.isPublic"
          disabled
        />
        {{ fieldsData.isPublic ? 'Приватная группа' : 'Публичная группа' }}
      </label>
    </fieldset>
    <div class="mt-4 flex justify-between">
      <button class="btn btn-soft btn-secondary" @click="$emit('close')">Отмена</button>
      <button class="btn btn-soft btn-primary" :disabled="isNotOk" @click="createGroup">Создать</button>
    </div>
  </div>
</template>

<script lang="ts" setup>
  import type { CreateGroupData, CreateGroupResponse } from '../../shared/types';

  const fieldsData = ref<CreateGroupData>({
    name: '',
    description: '',
    isPublic: false,
  });
  const isNotOk = ref(true);

  watch(
    () => fieldsData.value.name,
    (newVal) => {
      if (newVal.length < 3 || newVal.length > 50) {
        isNotOk.value = true;
      } else {
        isNotOk.value = false;
      }
    }
  );

  const emit = defineEmits(['close']);

  const createGroup = async () => {
    const { data, error } = await useGroupsService().createGroup(fieldsData.value);
    if (data && !error) {
      console.log(data);
      const response = data as CreateGroupResponse;
      navigateTo(`/group/${response.group.id}`);
      emit('close');
    }
  };
</script>

<style></style>
