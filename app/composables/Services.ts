import { $fetch } from 'ofetch'
import { useNuxtApp } from '#app'
import type { Group, CreateGroupData, CreateGroupResponse, GroupsResponse } from '../../shared/types'
// Базовый API клиент
export const useApiClient = () => {
  const config = useRuntimeConfig()

  const apiCall = async <T>(endpoint: string, options: any = {}) => {
    const { data, pending, error, refresh } = await useFetch<T>(config.public.apiUrl + endpoint, {
      ...options
    })


    return { data, pending, error, refresh }
  }

  // Прямой вызов API без реактивности - для случаев когда нужны данные сразу
  const apiCallDirect = async <T>(endpoint: string, options: any = {}) => {
    try {
      console.log('🔧 DEBUG (apiCallDirect): Начинаем запрос на', endpoint);

      // Получаем токен из сессии
      const { session } = useUserSession();
      console.log('🔧 DEBUG (apiCallDirect): Сессия:', session.value);
      const token = session.value?.secure?.apiToken;
      console.log('🔧 DEBUG (apiCallDirect): Токен:', token ? `${token.substring(0, 20)}...` : 'НЕТ');

      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...options.headers
      };

      // Добавляем Bearer токен если есть
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      console.log('🔧 DEBUG (apiCallDirect): Заголовки:', headers);
      console.log('🔧 DEBUG (apiCallDirect): URL:', config.public.apiUrl + endpoint);

      const response = await $fetch<T>(config.public.apiUrl + endpoint, {
        ...options,
        headers
      })

      console.log('🔧 DEBUG (apiCallDirect): Ответ:', response);
      return { data: response, error: null }
    } catch (error: any) {
      console.error('🔧 DEBUG (apiCallDirect): Ошибка:', error);
      // Если ошибка содержит data (ответ сервера), используем её
      const errorData = error.data || error.message || 'Unknown error'
      return { data: null, error: errorData }
    }
  }

  return { apiCall, apiCallDirect }
}

// Улучшенный API клиент с Bearer токеном
export const useApi = () => {
  const config = useRuntimeConfig()

  const makeRequest = async <T>(endpoint: string, options: any = {}) => {
    try {
      // Получаем токен из сессии
      const { session } = useUserSession();

      // DEBUG логи отключены
      // console.log('🔍 DEBUG: Полная сессия:', session.value);
      // console.log('🔍 DEBUG: Secure данные:', session.value?.secure);
      // console.log('🔍 DEBUG: API токен:', session.value?.secure?.apiToken);
      // console.log('🔍 DEBUG: Пользователь:', session.value?.user);

      let token = session.value?.secure?.apiToken;

      // Если токена нет в сессии, получаем с сервера
      if (!token) {
        // console.log('⚠️ DEBUG: Токен не найден в сессии, получаем с сервера...');
        try {
          const tokenResponse = await $fetch('/api/auth/token');
          // console.log('🔑 DEBUG: Ответ токен endpoint:', tokenResponse);
          token = tokenResponse.token;
        } catch (tokenError) {
          // console.log('❌ DEBUG: Ошибка получения токена:', tokenError);
        }
      }

      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...options.headers
      };

      // Добавляем Bearer токен если есть
      if (token) {
        headers.Authorization = `Bearer ${token}`;
        // console.log('✅ DEBUG: Bearer токен добавлен:', `Bearer ${token.substring(0, 20)}...`);
      } else {
        // console.log('❌ DEBUG: Токен не найден в сессии');
      }

      // console.log('🌐 DEBUG: Отправляем запрос на:', config.public.apiUrl + endpoint);
      // console.log('🌐 DEBUG: Заголовки:', headers);
      // console.log('🌐 DEBUG: Опции:', options);

      const response = await $fetch<T>(config.public.apiUrl + endpoint, {
        ...options,
        headers
      });

      // Проверяем на ошибку токена
      // console.log('🔧 DEBUG (apiCall): Ошибка:', response);


      // console.log('✅ DEBUG: Ответ получен:', response);
      return { data: response, error: null };
    } catch (error: any) {

      // console.error('❌ DEBUG: Детали ошибки:', error.data);
      const errorData = error.data || error.message || 'Unknown error';
      console.error('❌ DEBUG: Ошибка API запроса:', errorData);
      if (errorData && errorData.error === "Invalid or expired token") {
        // const { logout } = useUserSession()
        // await logout()
        console.log('🔧 DEBUG (apiCall): Токен истек, выполняем logout');
        useUserSession().clear();
        navigateTo('/login');
      }
      return { data: null, error: errorData };
    }
  };

  return {
    get: <T>(endpoint: string, options: any = {}) =>
      makeRequest<T>(endpoint, { ...options, method: 'GET' }),

    post: <T>(endpoint: string, body?: any, options: any = {}) =>
      makeRequest<T>(endpoint, { ...options, method: 'POST', body }),

    put: <T>(endpoint: string, body?: any, options: any = {}) =>
      makeRequest<T>(endpoint, { ...options, method: 'PUT', body }),

    delete: <T>(endpoint: string, options: any = {}) =>
      makeRequest<T>(endpoint, { ...options, method: 'DELETE' }),

    patch: <T>(endpoint: string, body?: any, options: any = {}) =>
      makeRequest<T>(endpoint, { ...options, method: 'PATCH', body }),
  };
}

// Использование в компоненте или другом composable
// const { data, error } = await useApi().get('/api/protected-resource')

// Сервис Авторизации
// export const useAuthService = () => {
//   const { apiCallDirect } = useApiClient()

//   const login = async (username: string, password: string) => {
//     return await apiCallDirect('/api/auth/login', { method: 'POST', body: { username, password } })
//   }

//   const register = async (username: string, password: string) => {
//     return await apiCallDirect('/api/auth/register', { method: 'POST', body: { username, password } })
//   }

//   return { login, register }
// }
export const useAuthService = () => {
  const config = useRuntimeConfig()

  const login = async (username: string, password: string) => {
    try {
      // Используем прямой $fetch для login endpoint
      const response = await $fetch(config.public.apiUrl + '/api/auth/login', {
        method: 'POST',
        body: { username, password }
      });
      return { data: response, error: null };
    } catch (error: any) {
      // Обработка ошибок, возможно, error.data содержит информацию от API
      return { data: null, error: { error: error.message || error.statusMessage || 'Login failed' } };
    }
  };

  const register = async (username: string, password: string) => {
    try {
      const response = await $fetch(config.public.apiUrl + '/api/auth/register', {
        method: 'POST',
        body: { username, password }
      });
      return { data: response, error: null };
    } catch (error: any) {
      return { data: null, error: { error: error.message || error.statusMessage || 'Registration failed' } };
    }
  };

  return { login, register };
}

// Сервис друзей
export const useFriendsService = () => {
  const api = useApi()

  const getFriends = async () => {
    return await api.get('/api/friends/list')
  }



  return {
    getFriends,
  }
}

// Сервис групп
export const useGroupsService = () => {
  const api = useApi()

  const getAllGroups = async () => {
    return await api.get<GroupsResponse>('/api/groups/public')
  }

  const getMyGroups = async () => {
    return await api.get<GroupsResponse>('/api/groups/my')
  }

  const getMembers = async (groupId: string) => {
    return await api.get(`/api/groups/members/${groupId}`)
  }

  const getGroupInfo = async (groupId: string) => {
    return await api.get<Group>(`/api/groups/${groupId}`)
  }

  const createGroup = async (data: CreateGroupData) => {
    return await api.post<CreateGroupResponse>('/api/groups/create', data)
  }

  return {
    getAllGroups,
    getMyGroups,
    getMembers,
    getGroupInfo,
    createGroup
  }
}
