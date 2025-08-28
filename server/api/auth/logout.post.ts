export default defineEventHandler(async (event) => {
    try {
        await clearUserSession(event);
        return { success: true, message: 'Logged out successfully' };
    } catch (error) {
        throw createError({
            statusCode: 500,
            statusMessage: 'Failed to logout'
        });
    }
});
