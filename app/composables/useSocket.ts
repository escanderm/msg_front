import { ref, onMounted, onUnmounted } from 'vue'
import { io, Socket } from 'socket.io-client'

export const useSocket = () => {
  const socket = ref<Socket | null>(null)
  const isConnected = ref(false)
  const error = ref<string | null>(null)
  const config = useRuntimeConfig();

  const connect = (token: string) => {
    try {
      // Закрываем предыдущее соединение, если оно есть
      if (socket.value) {
        socket.value.disconnect()
      }

      // Создаем новое соединение
      socket.value = io(config.public.apiUrl, {
        query: { token },
        transports: ['websocket'],
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
        timeout: 5000
      })

      // Обработчики событий
      socket.value.on('connect', () => {
        isConnected.value = true
        error.value = null
        console.log('Connected to socket server')
      })

      socket.value.on('disconnect', (reason) => {
        isConnected.value = false
        console.log('Disconnected from socket server:', reason)
      })

      socket.value.on('connect_error', (err) => {
        error.value = err.message
        console.error('Socket connection error:', err)
      })

      socket.value.on('error', (err) => {
        error.value = err.message
        console.error('Socket error:', err)
      })
    } catch (err: any) {
      error.value = err.message
      console.error('Failed to connect:', err)
    }
  }

  const disconnect = () => {
    if (socket.value) {
      socket.value.disconnect()
      socket.value = null
      isConnected.value = false
    }
  }

  // Отправка сообщения
  const sendMessage = (data: any) => {
    if (socket.value && isConnected.value) {
      console.log('🚀 Отправляем через сокет:', data);
      socket.value.emit('sendMessage', data)
    } else {
      console.error('Socket not connected')
    }
  }

  // Присоединение к группе
  const joinGroup = (groupId: string) => {
    if (socket.value && isConnected.value) {
      socket.value.emit('joinGroup', { groupId })
    }
  }

  // Покидание группы
  const leaveGroup = (groupId: string) => {
    if (socket.value && isConnected.value) {
      socket.value.emit('leaveGroup', { groupId })
    }
  }

  // Получение истории сообщений
  const getMessages = (data: any) => {
    if (socket.value && isConnected.value) {
      socket.value.emit('getMessages', data)
    }
  }

  // Подписка на события
  const onNewMessage = (callback: (message: any) => void) => {
    if (socket.value) {
      socket.value.on('newMessage', callback)
    }
  }

  const onMessagesHistory = (callback: (messages: any[]) => void) => {
    if (socket.value) {
      socket.value.on('messagesHistory', callback)
    }
  }

  const onFriendStatusChanged = (callback: (data: any) => void) => {
    if (socket.value) {
      socket.value.on('friendStatusChanged', callback)
    }
  }

  const onGroupJoined = (callback: (data: any) => void) => {
    if (socket.value) {
      socket.value.on('groupJoined', callback)
    }
  }

  const onGroupLeft = (callback: (data: any) => void) => {
    if (socket.value) {
      socket.value.on('groupLeft', callback)
    }
  }

  const onError = (callback: (error: any) => void) => {
    if (socket.value) {
      socket.value.on('error', callback)
    }
  }

  // Очистка при размонтировании
  onUnmounted(() => {
    disconnect()
  })

  return {
    socket,
    isConnected,
    error,
    connect,
    disconnect,
    sendMessage,
    joinGroup,
    leaveGroup,
    getMessages,
    onNewMessage,
    onMessagesHistory,
    onFriendStatusChanged,
    onGroupJoined,
    onGroupLeft,
    onError
  }
}
