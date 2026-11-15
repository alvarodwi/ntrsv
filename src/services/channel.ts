import type { LaneEvent } from '@/types/laneEvent'

const laneChannel = new BroadcastChannel('ntrsv-lane')

export function postLaneEvent(event: LaneEvent) {
  laneChannel.postMessage(event)
}

// Replaces any previous handler: one per page.
export function onLaneEvent(handler: (event: LaneEvent) => void) {
  laneChannel.onmessage = (event: MessageEvent<LaneEvent>) => handler(event.data)
}
