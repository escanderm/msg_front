<template>
  <div class="flex flex-col items-center justify-center h-full">
    <h1 class="text-2xl font-bold -mt-10 mb-4">Добро пожаловать!</h1>
    <div class="w-full flex flex-col items-center justify-center mt-4">
      <fieldset class="fieldset w-full px-4">
        <legend class="fieldset-legend">Как вас зовут?</legend>
        <input type="text" class="input w-full" placeholder="Имя/Ник" v-model="login" />
        <p class="label">Ваш логин, как будут видеть вас другие участники</p>
      </fieldset>

      <fieldset class="fieldset w-full px-4 mt-4">
        <legend class="fieldset-legend">Ваш пароль</legend>
        <input type="password" class="input w-full" placeholder="Пароль" v-model="password" />
        <p class="label break-words">Запомните его, он будет использоваться для входа в систему</p>
      </fieldset>
      <div class="mt-8 flex gap-8">
        <button class="btn btn-outline btn-primary" @click="handleLogin">Войти</button>
        <button class="btn btn-outline btn-accent" @click="handleRegister">Зарегистрироваться</button>
      </div>
    </div>
    <div role="alert" class="alert alert-warning alert-soft mt-8 relative pr-8" v-if="errorMessage" v-auto-animate>
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" class="h-6 w-6 shrink-0 stroke-current">
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
        ></path>
      </svg>
      <span>{{ errorMessage }}</span>
      <div class="absolute top-2 right-2">
        <Icon name="mdi:close" class="w-10 h-10 text-secondary" @click="errorMessage = ''" />
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
  import { useAppStore } from '~/stores/AppModule';

  const login = ref<string>('');
  const password = ref<string>('');
  const errorMessage = ref<string>('');

  const store = useAppStore();
  const { loggedIn } = useUserSession();

  // Автоматический редирект если уже авторизован
  watchEffect(() => {
    if (loggedIn.value) {
      navigateTo('/');
    }
  });

  const handleLogin = async () => {
    if (login.value.length < 3 || password.value.length < 3) {
      errorMessage.value = 'Логин и пароль должны быть не менее 3 символов';
      return;
    }

    const { error } = await store.login(login.value, password.value);

    if (error) {
      errorMessage.value = error;
      return;
    }

    // Автоматический редирект после успешного логина
    await navigateTo('/');
  };

  const handleRegister = async () => {
    if (login.value.length < 3 || password.value.length < 3) {
      errorMessage.value = 'Логин и пароль должны быть не менее 3 символов';
      return;
    }
    // TODO: Implement register logic
    const { register: registerService } = useAuthService();
    const { data, error } = await registerService(login.value, password.value);
    if (error) {
      errorMessage.value = error.error as string;
      return;
    }
    // TODO: Implement register logic
  };
</script>
