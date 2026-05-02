import { Client, type StompSubscription } from '@stomp/stompjs'
import SockJS from 'sockjs-client'
import { useAuthStore } from '@/store/auth.store'
import type { LiveAttendanceEvent } from '@/types'

const WS_URL = import.meta.env.VITE_WS_URL ?? 'http://localhost:8080/ws'

let stompClient: Client | null = null

export function connectWebSocket(): Client {
  if (stompClient?.connected) return stompClient

  stompClient = new Client({
    webSocketFactory: () => new SockJS(WS_URL),
    connectHeaders: {
      Authorization: `Bearer ${useAuthStore.getState().accessToken ?? ''}`,
    },
    reconnectDelay: 5_000,
  })

  stompClient.activate()
  return stompClient
}

export function subscribeToSession(
  seanceId: string,
  onEvent: (event: LiveAttendanceEvent) => void,
): StompSubscription | null {
  const client = connectWebSocket()

  if (!client.connected) {
    client.onConnect = () => {
      client.subscribe(`/topic/seances/${seanceId}`, (message) => {
        onEvent(JSON.parse(message.body) as LiveAttendanceEvent)
      })
    }
    return null
  }

  return client.subscribe(`/topic/seances/${seanceId}`, (message) => {
    onEvent(JSON.parse(message.body) as LiveAttendanceEvent)
  })
}

export function disconnectWebSocket(): void {
  stompClient?.deactivate()
  stompClient = null
}
