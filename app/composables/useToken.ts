export const useToken = () => {
    const token = ref<string | null>(null)
    const loading = ref(false)

    const getToken = async (): Promise<string | null> => {
        console.log('🔍 Получаем токен...')

        // Сначала пробуем из сессии
        const { session } = useUserSession()
        console.log('🔍 Сессия:', session.value)
        let authToken: string | null = session.value?.secure?.apiToken || null
        console.log('🔍 Токен из сессии:', authToken)

        // Если нет в сессии, получаем с сервера
        if (!authToken) {
            console.log('⚠️ Токен не найден в сессии, запрашиваем с сервера...')
            loading.value = true
            try {
                const response = await $fetch('/api/auth/token') as { token: string | null }
                console.log('🔑 Ответ сервера:', response)
                authToken = response.token || null
                console.log('🔑 Токен с сервера:', authToken)
            } catch (error) {
                console.error('❌ Ошибка получения токена:', error)
                authToken = null
            } finally {
                loading.value = false
            }
        }

        token.value = authToken
        console.log('✅ Итоговый токен:', authToken)
        return authToken
    }

    return {
        token: readonly(token),
        loading: readonly(loading),
        getToken
    }
}
