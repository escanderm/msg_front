<template>
  <!-- <div class="p-4 bg-gray-100 rounded-lg">
    <h3 class="text-lg font-bold mb-4">🔍 Debug Session Info</h3>

    <div class="space-y-2">
      <div>
        <strong>Logged In:</strong>
        <span :class="loggedIn ? 'text-green-600' : 'text-red-600'">
          {{ loggedIn ? 'Да' : 'Нет' }}
        </span>
      </div>

      <div>
        <strong>User:</strong>
        <pre class="bg-white p-2 rounded text-xs">{{ JSON.stringify(user, null, 2) }}</pre>
      </div>

      <div>
        <strong>Full Session:</strong>
        <pre class="bg-white p-2 rounded text-xs">{{ JSON.stringify(session, null, 2) }}</pre>
      </div>
    </div>

    <div class="mt-4 space-x-2">
      <button @click="testLogin" class="bg-blue-500 text-white px-3 py-1 rounded text-sm">Тест Логин</button>

      <button @click="testApiCall" class="bg-green-500 text-white px-3 py-1 rounded text-sm">Тест API</button>

      <button @click="testFriends" class="bg-yellow-500 text-white px-3 py-1 rounded text-sm">Тест Друзей</button>

      <button @click="refreshSession" class="bg-purple-500 text-white px-3 py-1 rounded text-sm">
        Обновить Сессию
      </button>

      <button @click="clearSession" class="bg-red-500 text-white px-3 py-1 rounded text-sm">Очистить</button>
    </div>

    <div v-if="testResult" class="mt-4">
      <strong>Результат теста:</strong>
      <pre class="bg-white p-2 rounded text-xs">{{ JSON.stringify(testResult, null, 2) }}</pre>
    </div>
  </div> -->
</template>

<script setup lang="ts">
  // В Nuxt 4 импортируем явно
  import { useAppStore } from '~/stores/AppModule';

  // Проверяем что все composables доступны
  console.log('🔧 Проверяем доступность composables (Nuxt 4)...');

  const { session, loggedIn, user, clear } = useUserSession();
  console.log('✅ useUserSession работает');

  // Импортируем store явно для Nuxt 4
  let appStore;
  try {
    appStore = useAppStore();
    console.log('✅ useAppStore работает');
  } catch (error) {
    console.error('❌ Ошибка с useAppStore:', error);
    appStore = null;
  }

  let api;
  try {
    api = useApi();
    console.log('✅ useApi работает');
  } catch (error) {
    console.error('❌ Ошибка с useApi:', error);
    api = null;
  }

  const testResult = ref<any>(null);

  const testLogin = async () => {
    console.log('🧪 Тестируем логин...');

    // Сначала пробуем через store (если доступен)
    if (appStore) {
      try {
        console.log('🧪 Тестируем через appStore...');
        const result = await appStore.login('alice', 'password123');
        testResult.value = result;
        console.log('🧪 Результат логина через store:', result);
        return;
      } catch (error) {
        console.error('❌ Ошибка логина через store:', error);
      }
    }

    // Fallback: прямой тест авторизации
    try {
      console.log('🧪 Тестируем прямую авторизацию через useAuthService...');
      const authService = useAuthService();
      const loginResult = await authService.login('alice', 'password123');
      console.log('🔍 Результат прямой авторизации:', loginResult);

      if (loginResult.data && loginResult.data.token) {
        // Сохраняем сессию напрямую
        console.log('💾 Сохраняем сессию напрямую...');
        const sessionResponse = await $fetch('/api/auth/session', {
          method: 'POST',
          body: {
            user: loginResult.data.user,
            secure: {
              apiToken: loginResult.data.token,
            },
          },
        });
        console.log('✅ Сессия сохранена:', sessionResponse);
        testResult.value = { success: true, data: loginResult.data };
      } else {
        testResult.value = loginResult;
      }
    } catch (error) {
      console.error('❌ Ошибка теста логина:', error);
      testResult.value = { error: (error as Error).message };
    }
  };

  const testApiCall = async () => {
    console.log('🧪 Тестируем API вызов...');
    if (!api) {
      console.error('❌ api недоступен');
      testResult.value = { error: 'api недоступен' };
      return;
    }
    const result = await api.get('/api/auth/profile');
    testResult.value = result;
    console.log('🧪 Результат API:', result);
  };

  const testFriends = async () => {
    console.log('🧪 Тестируем получение друзей...');
    try {
      const friendsService = useFriendsService();
      const result = await friendsService.getFriends();
      testResult.value = result;
      console.log('🧪 Результат получения друзей:', result);
    } catch (error) {
      console.error('❌ Ошибка получения друзей:', error);
      testResult.value = { error: (error as Error).message };
    }
  };

  const refreshSession = () => {
    console.log('🔄 Обновляем данные сессии...');
    console.log('Session:', session.value);
    console.log('User:', user.value);
    console.log('LoggedIn:', loggedIn.value);
  };

  const clearSession = async () => {
    console.log('🗑️ Очищаем сессию...');
    await clear();
    testResult.value = null;
  };
</script>
