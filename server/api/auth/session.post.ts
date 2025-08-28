export default defineEventHandler(async (event) => {
    try {
        const body = await readBody(event);
        console.log('📝 DEBUG (session endpoint): Получены данные:', body);

        if (!body.user) {
            console.error('❌ DEBUG (session endpoint): User data отсутствует');
            throw createError({
                statusCode: 400,
                statusMessage: 'User data is required'
            });
        }

        const sessionData = {
            user: body.user,
            secure: body.secure || {},
            loggedInAt: new Date()
        };

        console.log('💾 DEBUG (session endpoint): Сохраняем сессию:', sessionData);

        await setUserSession(event, sessionData);

        // Проверяем что сессия сохранилась
        const savedSession = await getUserSession(event);
        console.log('✅ DEBUG (session endpoint): Сессия сохранена:', savedSession);

        return { success: true, session: savedSession };
    } catch (error) {
        console.error('❌ DEBUG (session endpoint): Ошибка:', error);
        throw createError({
            statusCode: 500,
            statusMessage: 'Failed to set user session'
        });
    }
});