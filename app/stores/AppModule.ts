// stores/AppModule.ts
import { defineStore } from "pinia";
import type { UserSession } from "#auth-utils"; // Импортируем тип из nuxt-auth-utils

// Определите тип вашего пользователя, если он отличается от UserSession
// Например, если ваш API возвращает user.id и user.username
interface MyUser {
  id: string;
  username: string;
}

export const useAppStore = defineStore("app", () => {
  const { fetch, clear, loggedIn, user } = useUserSession(); // useUserSession без дженериков
  const showAlert = ref(false);
  const alertMessage = ref<any>(null);
  const activeTab = ref('friends');

  const login = async (username: string, password: string) => {
    try {
      console.log('🚀 DEBUG: Начинаем авторизацию для пользователя:', username);

      // Предполагаем, что useAuthService().login возвращает токен и данные пользователя
      const response = await useAuthService().login(username, password);
      console.log('🔍 DEBUG: Ответ от сервиса авторизации:', response);

      if (response.error) {
        console.error('❌ DEBUG: Ошибка авторизации:', response.error);
        return { error: response.error.error as string };
      }

      const data = response.data as any;
      console.log('🔍 DEBUG: Данные из ответа:', data);

      if (!data || !data.user || !data.token) {
        console.error('❌ DEBUG: Неполные данные от сервера:', { data, hasUser: !!data?.user, hasToken: !!data?.token });
        return { error: 'Неверный ответ сервера' };
      }

      // Используем update из useUserSession для установки состояния сессии
      // nuxt-auth-utils обычно ожидает объект session с полем user
      // Если ваш API возвращает просто user и token, возможно, нужно немного преобразовать
      // Например, если токен используется для установки cookie на сервере через API,
      // или если вы хотите хранить токен в session (не рекомендуется для чувствительных данных напрямую)
      // Лучше использовать стандартный механизм сессий nuxt-auth-utils, если он подходит.

      // Если login endpoint устанавливает cookie (например, session cookie),
      // то useUserSession автоматически обработает его.
      // Если же вы получаете JWT, вам нужно решить, как его использовать.
      // Один из вариантов: хранить его в cookie (установленном сервером при login)
      // или использовать его для последующих запросов.

      // Предположим, ваш login endpoint устанавливает необходимую cookie.
      // Тогда мы просто обновляем состояние сессии в Pinia/Nuxt.

      // Обновляем сессию через API endpoint
      const sessionData = {
        user: data.user,
        secure: {
          apiToken: data.token
        }
      };

      console.log('💾 DEBUG: Сохраняем в сессию:', sessionData);

      const sessionResponse = await $fetch('/api/auth/session', {
        method: 'POST',
        body: sessionData
      });

      console.log('✅ DEBUG: Сессия сохранена:', sessionResponse);

      // Проверяем что сессия действительно установлена
      const { session } = useUserSession();
      console.log('🔍 DEBUG: Проверяем сессию после сохранения:', session.value);

      return { data: 'Успешный вход', error: null };
    } catch (error: any) {
      return { error: error.message || 'Ошибка входа' };
    }
  };

  const logout = async () => {
    try {
      // Вызываем logout endpoint
      await $fetch('/api/auth/logout', {
        method: 'POST'
      });

      // Очищаем состояние сессии в Nuxt/Pinia
      await clear();
    } catch (error) {
      console.error("Ошибка при выходе:", error);
      // Даже если API вернул ошибку, очищаем локальное состояние
      await clear();
    }
  };

  // isAuthenticated теперь можно получить из loggedIn из useUserSession
  // const isAuthenticated = computed(() => loggedIn.value); // Или использовать loggedIn напрямую

  return { user, login, logout, loggedIn, showAlert, alertMessage, activeTab }; // Возвращаем нужные свойства/методы
});