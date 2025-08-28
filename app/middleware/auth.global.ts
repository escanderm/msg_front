export default defineNuxtRouteMiddleware(async (to) => {
  // const { loggedIn } = useUserSession();

  // // Если не авторизован и пытается зайти на защищенную страницу
  // if (!loggedIn.value && to.path !== '/') {
  //   return navigateTo('/login');
  // }

  // // Если авторизован и пытается зайти на страницу логина
  // if (loggedIn.value && to.path === '/login') {
  //   return navigateTo('/');
  // }
});
