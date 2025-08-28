export default defineEventHandler(async (event) => {
    try {
        const session = await getUserSession(event);
        console.log('🔍 DEBUG (token endpoint): Сессия на сервере:', session);

        if (!session || !session.secure?.apiToken) {
            return { token: null, error: 'No token found' };
        }

        return {
            token: session.secure.apiToken,
            user: session.user
        };
    } catch (error) {
        console.error('❌ DEBUG (token endpoint): Ошибка:', error);
        return { token: null, error: 'Failed to get token' };
    }
});
