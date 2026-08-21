# Video Conference — Technical Documentation

> **Project:** Video Conference  
> **Repository:** `NavidVafaeiMajd/video-conference`  
> **Document Type:** Technical / Engineering Documentation  
> **Status:** Active Development  
> **Last Reviewed:** 2026-08-21

---

## 1. Overview

Video Conference is a browser-based real-time video conferencing application that allows multiple users to join a shared room and communicate through audio and video.

The application is implemented as a client-side React/Next.js application and uses **mediasoup** on the media layer and **Socket.IO** for signaling and real-time room communication.

The current implementation supports the following core capabilities:

- Creating/joining a video chat room
- User identification by name
- Camera streaming
- Microphone streaming
- Remote participant video/audio consumption
- Participant state synchronization
- Camera on/off
- Microphone on/off
- Screen sharing
- Real-time producer discovery
- Remote producer cleanup
- Responsive meeting-room UI

The frontend is responsible for media acquisition, mediasoup client transport management, room state and UI rendering, while the media/signaling backend is external to this repository.

---

# 2. Product Goal

The main goal of the project is to provide a lightweight browser-based video conference experience without requiring users to install a dedicated desktop application.

The intended user flow is:

```text
Open Application
      ↓
Enter Room Name + User Name
      ↓
Create / Join Room
      ↓
Request Camera & Microphone Permission
      ↓
Connect to Signaling Server
      ↓
Receive mediasoup RTP Capabilities
      ↓
Create mediasoup Device
      ↓
Create WebRTC Send Transport
      ↓
Publish Local Audio/Video
      ↓
Discover Existing Participants
      ↓
Create Receive Transports
      ↓
Consume Remote Audio/Video
      ↓
Real-time Conference
```

---

# 3. Technology Stack

## 3.1 Frontend

| Technology | Version | Purpose |
|---|---:|---|
| Next.js | 16.2.5 | Application framework |
| React | 19.2.4 | UI rendering |
| React DOM | 19.2.4 | Browser rendering |
| TypeScript | ^5 | Static typing |
| Tailwind CSS | ^4 | Styling |
| ESLint | ^9 | Code quality / linting |

The dependency versions above are taken directly from the current `package.json`.

## 3.2 Real-time Communication

| Technology | Purpose |
|---|---|
| Socket.IO Client | Signaling and room events |
| WebSocket transport | Real-time communication with backend |

The client explicitly configures Socket.IO to use WebSocket transport and connects to an external signaling server.

## 3.3 Media / WebRTC

| Technology | Purpose |
|---|---|
| mediasoup-client | WebRTC media transport and producer/consumer management |
| Web Media APIs | Camera, microphone and screen capture |
| WebRTC / RTP | Real-time media delivery |

The application uses `mediasoup-client.Device`, send transports, receive transports, producers and consumers to manage media streams.

---

# 4. High-Level Architecture

The system follows a client + signaling/media-server architecture.

```text
                    ┌───────────────────────┐
                    │       Browser A       │
                    │                       │
                    │ Next.js / React       │
                    │ mediasoup-client      │
                    │ Socket.IO             │
                    └───────────┬───────────┘
                                │
                                │ Signaling
                                │ Socket.IO
                                ▼
                    ┌───────────────────────┐
                    │   Signaling Server    │
                    │                       │
                    │ Room Management        │
                    │ Producer Management    │
                    │ Transport Signaling    │
                    └───────────┬───────────┘
                                │
                                │
                                ▼
                    ┌───────────────────────┐
                    │    mediasoup Server   │
                    │                       │
                    │ Router                 │
                    │ WebRTC Transports     │
                    │ Producers             │
                    │ Consumers             │
                    └───────────┬───────────┘
                                │
                                │ WebRTC Media
                                │
             ┌──────────────────┴──────────────────┐
             │                                     │
             ▼                                     ▼
      ┌──────────────┐                      ┌──────────────┐
      │   Browser B  │                      │   Browser C  │
      │ mediasoup    │                      │ mediasoup    │
      │   client     │                      │   client     │
      └──────────────┘                      └──────────────┘
```

### Important Architecture Note

The current GitHub repository contains the frontend application and does **not** contain the mediasoup backend implementation. The frontend communicates with an external Socket.IO/media server. This distinction should remain explicit in all technical documentation because the repository alone is not a complete deployable conferencing backend.

---

# 5. Repository Structure

The project follows the Next.js App Router structure.

```text
video-conference/
│
├── app/
│   ├── [components]/
│   │   ├── footer/
│   │   ├── main/
│   │   ├── room/
│   │   ├── sidebar/
│   │   └── Header.tsx
│   │
│   ├── [hooks]/
│   │   ├── joinContext.tsx
│   │   ├── roomNameContext.tsx
│   │   ├── userInfoContext.tsx
│   │   ├── useConsume.tsx
│   │   ├── useGetMedia.tsx
│   │   └── useTransport.tsx
│   │
│   ├── chat-room/
│   │   ├── layout.tsx
│   │   └── page.tsx
│   │
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
│
├── public/
├── Dockerfile
├── package.json
├── pnpm-lock.yaml
├── tsconfig.json
├── eslint.config.mjs
└── README.md
```

The repository currently separates reusable UI components from conferencing-specific hooks, which is a useful separation for the media layer.

---

# 6. Main Application Flow

## 6.1 Landing Page

The landing page requests:

- Room title
- User full name

The room name and user information are stored in React context before navigating to the chat room.

---

## 6.2 Room Entry

The `/chat-room` route:

1. Reads the room name from the query string.
2. Verifies that a room exists in the URL.
3. Requests the participant name.
4. Marks the user as joined.
5. Renders the main `Room` component.

Current routing pattern:

```text
/
└── /chat-room?roomName=<room>
```

---

# 7. Media Acquisition

The browser requests access to camera and microphone using:

```text
navigator.mediaDevices.getUserMedia()
```

The current implementation requests:

```text
audio: true
video:
  width: 640 - 1920
  height: 400 - 1080
```

After obtaining the stream, the application extracts the video and audio tracks and stores them for the mediasoup producers.

---

# 8. Signaling Layer

Socket.IO is used for signaling between the browser and the conferencing backend.

The client currently uses WebSocket transport:

```text
Socket.IO
    ↓
WebSocket
    ↓
Signaling Server
```

The implementation uses events such as:

```text
joinRoom
getRoomPeers
getProducers
createWebRtcTransport
transport-connect
transport-produce
transport-recv-connect
consume
consumer-resume
new-producer
producer-closed
room-peers
update-user-data
```

These events coordinate room membership, WebRTC transport creation, producer creation and consumer creation.

---

# 9. mediasoup Workflow

The media architecture is based on the mediasoup SFU model.

## 9.1 Device Initialization

After joining a room, the client receives the server's RTP capabilities.

The client then initializes:

```text
mediasoup.Device
        ↓
device.load({
  routerRtpCapabilities
})
```

This allows the browser to negotiate media capabilities with the mediasoup router.

---

## 9.2 Send Transport

The application requests a WebRTC transport from the backend:

```text
createWebRtcTransport
consumer: false
```

The returned transport parameters are used to create a mediasoup send transport.

The transport handles:

- DTLS connection
- Producer creation
- Video publishing
- Audio publishing

The current code creates separate media producers for video and audio.

---

## 9.3 Receive Transport

When a remote producer is detected, the client requests a receive transport:

```text
createWebRtcTransport
consumer: true
```

The client then consumes the remote producer using:

```text
consume
```

and creates a local `MediaStream` for received tracks.

---

# 10. Producer / Consumer Model

The media lifecycle can be represented as:

```text
Local Camera
     │
     ▼
MediaStreamTrack
     │
     ▼
mediasoup Producer
     │
     ▼
mediasoup Router
     │
     ▼
Remote Consumer
     │
     ▼
MediaStreamTrack
     │
     ▼
Remote Video/Audio UI
```

The client actively listens for newly created producers:

```text
new-producer
      ↓
signalNewConsumerTransport()
      ↓
create receive transport
      ↓
consume()
      ↓
consumer-resume
      ↓
render remote media
```

This behavior is implemented in `useConsume.tsx` and `room.tsx`.

---

# 11. Camera and Microphone Controls

The local participant can enable/disable camera and microphone.

The current implementation does not recreate the media stream. Instead, it toggles the corresponding `MediaStreamTrack.enabled` value.

Example:

```text
track.enabled = false
```

The UI state is updated and participant metadata is sent through Socket.IO using:

```text
update-user-data
```

This allows other participants to know whether the camera or microphone is currently active.

---

# 12. Screen Sharing

Screen sharing uses the browser:

```text
navigator.mediaDevices.getDisplayMedia()
```

A display video track is created and published through a mediasoup producer.

Current flow:

```text
Share Screen
    ↓
getDisplayMedia()
    ↓
Display Video Track
    ↓
mediasoup Producer
    ↓
Remote Participants
```

### Future Improvement

Screen sharing should eventually be modeled as a distinct producer with explicit metadata such as:

```json
{
  "type": "screen"
}
```

This makes UI rendering, replacement of camera video and producer cleanup easier to manage.

---

# 13. Video Quality Strategy

The current implementation configures multiple RTP encodings:

```text
r0 → 100 kbps
r1 → 300 kbps
r2 → 900 kbps
```

with:

```text
scalabilityMode: S1T3
```

This indicates an intention to support scalable video encoding and different bitrate levels.

This is an important part of the project because video-conference applications are sensitive to:

- Network bandwidth
- Packet loss
- Latency
- CPU usage
- Device capability
- Number of participants

---

# 14. State Management

The current application uses lightweight React Context and local component state instead of a dedicated external state library.

The main contexts are:

```text
joinContext
roomNameContext
userInfoContext
```

These contexts are responsible for sharing:

- Join state
- Room name
- User identity

Media-specific state is maintained locally inside the room implementation.

---

# 15. UI Architecture

The application separates UI into reusable components:

```text
Header
Footer
Sidebar
VideoSec
Room
Main Controls
```

The room page acts as the orchestration layer, while dedicated hooks encapsulate media functionality.

This separation is especially useful for real-time applications because media lifecycle code is complex and should not be mixed unnecessarily with presentation logic.

---

# 16. Error Handling

The current implementation contains basic error handling around:

- Camera/microphone permission failures
- mediasoup device initialization
- transport connections
- consumer creation
- producer/transport closing

However, error handling is currently oriented toward developer debugging and console logging rather than a complete user-facing error strategy.

## Recommended Production Error States

The production UI should explicitly handle:

```text
Camera Permission Denied
Microphone Permission Denied
Camera Not Found
Microphone Not Found
WebSocket Connection Failed
WebSocket Disconnected
Media Server Unavailable
Room Not Found
Invalid Room
Consumer Creation Failed
Producer Creation Failed
Network Degraded
```

---

# 17. Important Technical Challenges

## 17.1 Real-Time Media

The biggest technical challenge is coordinating real-time media across multiple participants.

Unlike a normal HTTP application, media sessions are stateful and involve:

- RTP
- DTLS
- ICE
- WebRTC transports
- Producers
- Consumers
- Network changes

Any incorrect lifecycle transition can cause audio/video to stop working.

---

## 17.2 Producer / Consumer Lifecycle

When users enter or leave a room, producers and consumers must be correctly created and destroyed.

The project already listens for:

```text
new-producer
producer-closed
```

and removes the corresponding consumer transport and UI data when a producer closes.

This lifecycle is one of the most important areas for regression testing.

---

## 17.3 Browser Media Permissions

Camera and microphone permissions differ by browser, operating system and security context.

The application therefore depends on:

```text
HTTPS
+
valid browser permissions
+
available media devices
```

Development and production environments should be tested independently.

---

## 17.4 Network Quality

Video conferencing cannot assume a stable network.

Real-world conditions include:

```text
High latency
Packet loss
Bandwidth limitation
Network switching
Wi-Fi instability
Mobile network changes
Temporary disconnect
```

A production version should expose network quality and reconnect states to the user.

---

## 17.5 Scalability

An SFU architecture is substantially more scalable than a pure peer-to-peer mesh for multi-user meetings, but server resources still increase as the number of producers and consumers grows.

Capacity planning should consider:

```text
Participants
×
Audio Producers
+
Video Producers
+
Screen Share Producers
+
Consumers
```

Load testing should therefore be performed with realistic participant counts rather than only two-browser manual tests.

---

# 18. Security Considerations

The current frontend contains a hard-coded Socket.IO endpoint:

```text
https://192.168.1.20:9000
```

This should not remain hard-coded in production.

Recommended configuration:

```env
NEXT_PUBLIC_SIGNALING_URL=https://example.com
```

and:

```ts
const socket = io(
  process.env.NEXT_PUBLIC_SIGNALING_URL,
  {
    autoConnect: false,
    secure: true,
    transports: ["websocket"],
  }
);
```

The endpoint should be environment-specific:

```text
Development
Staging
Production
```

The current repository also does not demonstrate a complete authentication or authorization layer, so room access and participant permissions should be considered an additional backend responsibility.

---

# 19. Deployment

The repository includes a Dockerfile based on Node 20 Alpine and installs dependencies using pnpm.

Current Docker setup:

```text
Node 20 Alpine
      ↓
Install pnpm
      ↓
Install dependencies
      ↓
Copy source
      ↓
Run development server
```

### Important Deployment Note

The current Dockerfile exposes port `5173`, while the command runs:

```text
pnpm run dev --host
```

and the project's normal Next.js development script is:

```text
next dev
```

Next.js normally uses port `3000` unless configured otherwise, so the Docker port configuration should be verified and aligned before production deployment.

### Recommended Production Docker Strategy

The production container should preferably:

```text
pnpm install
    ↓
pnpm build
    ↓
pnpm start
```

instead of running the development server.

A multi-stage Docker build is also recommended.

---

# 20. Environment Configuration

The project should move environment-specific configuration out of source code.

Recommended variables:

```env
NEXT_PUBLIC_SIGNALING_URL=
NEXT_PUBLIC_APP_URL=
NEXT_PUBLIC_ENVIRONMENT=
```

Depending on the backend architecture, additional values may include:

```env
NEXT_PUBLIC_TURN_SERVER=
NEXT_PUBLIC_STUN_SERVER=
```

Sensitive server-side credentials must never be exposed through `NEXT_PUBLIC_*`.

---

# 21. Testing Strategy

A production-quality video conferencing application should be tested at several levels.

## 21.1 Unit Tests

Test isolated logic such as:

```text
Room state
Participant state
Media state transitions
Utility functions
State reducers
```

---

## 21.2 Component Tests

Test:

```text
Join screen
Room screen
Video components
Microphone control
Camera control
Participant cards
Screen-share control
```

---

## 21.3 Integration Tests

Integration tests should verify:

```text
Socket connection
Room join
Producer creation
Consumer creation
Participant synchronization
Producer removal
Reconnection
```

---

## 21.4 End-to-End Tests

The most important tests should run in a real browser environment.

Example scenarios:

```text
User A creates room
User B joins room
A sees B
B sees A
A enables camera
B receives video
A mutes microphone
B sees microphone state
A shares screen
B receives screen share
A leaves room
B sees A removed
```

---

# 22. GIF / Visual Test Evidence

This section should contain short GIF recordings for important product flows.

The objective is not decoration; the GIFs act as lightweight visual evidence that the feature works correctly.

## GIF 01 — Create Room

**Scenario**

```text
Open application
→ Enter room title
→ Enter user name
→ Create room
→ Enter conference
```

**Evidence**

> Add GIF here

```md
![Create Room](./docs/gifs/create-room.gif)
```

---

## GIF 02 — Join Room

**Scenario**

```text
User A creates room
→ User B opens same room
→ User B joins
→ Both participants appear
```

**Evidence**

> Add GIF here

```md
![Join Room](./docs/gifs/join-room.gif)
```

---

## GIF 03 — Audio Toggle

**Scenario**

```text
Join room
→ Disable microphone
→ Verify local state
→ Verify remote participant state
→ Enable microphone
```

**Evidence**

> Add GIF here

```md
![Audio Toggle](./docs/gifs/audio-toggle.gif)
```

---

## GIF 04 — Camera Toggle

**Scenario**

```text
Camera ON
→ Camera OFF
→ Remote participant sees camera disabled
→ Camera ON
```

**Evidence**

> Add GIF here

```md
![Camera Toggle](./docs/gifs/camera-toggle.gif)
```

---

## GIF 05 — Screen Sharing

**Scenario**

```text
Join room
→ Start screen share
→ Remote user receives shared screen
→ Stop screen share
```

**Evidence**

> Add GIF here

```md
![Screen Sharing](./docs/gifs/screen-sharing.gif)
```

---

## GIF 06 — Participant Leave

**Scenario**

```text
Two users in room
→ User B leaves
→ User A receives producer-closed / participant update
→ B disappears from UI
```

**Evidence**

> Add GIF here

```md
![Participant Leave](./docs/gifs/participant-leave.gif)
```

---

# 23. Recommended GIF Directory

A clean documentation structure would be:

```text
docs/
└── gifs/
    ├── create-room.gif
    ├── join-room.gif
    ├── audio-toggle.gif
    ├── camera-toggle.gif
    ├── screen-sharing.gif
    └── participant-leave.gif
```

The GIFs should be short and focused on one behavior.

Recommended duration:

```text
5–15 seconds
```

Avoid recording unnecessary idle time.

---

# 24. Known Limitations

The current implementation should be considered an early-stage conferencing client rather than a complete production conferencing platform.

Known limitations / areas that require further work include:

### Backend Dependency

The repository depends on an external Socket.IO/mediasoup server.

### Hard-coded Server URL

The signaling server URL is currently embedded directly in frontend source code.

### No Automated Test Suite

The current `package.json` defines lint/build/start scripts but no Jest, Vitest, Playwright or Cypress test workflow.

### Development-oriented Dockerfile

The current Dockerfile runs the development server instead of a production build.

### Authentication

No complete user authentication or authorization flow is visible in the current frontend implementation.

### Production Observability

A production observability system is not currently documented.

Recommended additions:

```text
Sentry
OpenTelemetry
Structured logging
WebRTC metrics
Socket connection metrics
Server health checks
```

---

# 25. Observability Requirements

For a real production deployment, the following metrics should be collected.

## Client Metrics

```text
Join success rate
Join duration
Camera permission success/failure
Microphone permission success/failure
Socket connection success/failure
Socket reconnect count
Producer creation failures
Consumer creation failures
```

## Media Metrics

```text
RTT
Packet loss
Jitter
Available bitrate
Frames per second
Video resolution
Audio level
ICE state
DTLS state
```

## Backend Metrics

```text
Active rooms
Active participants
Active producers
Active consumers
Transport count
CPU
Memory
Network throughput
Worker utilization
```

---

# 26. Performance Considerations

Performance should be evaluated from three dimensions.

## CPU

Video encoding/decoding can become expensive with multiple participants.

## Network

Each participant can produce:

```text
1 audio stream
1 camera video stream
1 screen-sharing stream
```

and consume multiple remote streams.

## Rendering

Rendering many remote videos can also impact browser performance.

Recommended future optimization techniques include:

```text
Active Speaker Detection
Video prioritization
Pause hidden videos
Adaptive resolution
Reduced quality for non-active participants
Viewport-based rendering
```

---

# 27. Accessibility

The current UI should eventually be reviewed against accessibility requirements.

Important areas:

```text
Keyboard navigation
Focus management
Visible focus states
Accessible button labels
ARIA labels
Color contrast
Screen-reader support
Captions / transcription
```

For example, controls such as microphone and camera buttons should communicate both the action and the current state.

---

# 28. Browser Compatibility

The application relies on:

```text
WebRTC
getUserMedia
getDisplayMedia
WebSocket
MediaStream
```

Therefore browser compatibility should explicitly be tested on:

| Browser | Desktop | Mobile |
|---|---|---|
| Chrome | Required | Required |
| Edge | Required | Recommended |
| Firefox | Required | Recommended |
| Safari | Required | Required |

The final supported-browser matrix should be maintained as part of release documentation.

---

# 29. Development Workflow

Recommended development workflow:

```text
Feature Branch
      ↓
Implementation
      ↓
Lint
      ↓
Unit Tests
      ↓
Integration Tests
      ↓
E2E Tests
      ↓
Manual Video Conference Test
      ↓
GIF Evidence
      ↓
Code Review
      ↓
Merge
```

No feature affecting media behavior should be merged based solely on static code review.

---

# 30. Definition of Done

A conferencing feature should be considered complete only when:

```text
[ ] Feature implemented
[ ] TypeScript compilation succeeds
[ ] ESLint passes
[ ] Unit tests pass
[ ] Integration tests pass
[ ] E2E scenario passes
[ ] Tested in Chrome
[ ] Tested in Firefox
[ ] Tested in Safari
[ ] Tested with two participants
[ ] Tested with multiple participants
[ ] Tested with camera disabled
[ ] Tested with microphone disabled
[ ] Tested after reconnect
[ ] Tested after participant leaves
[ ] GIF evidence recorded
[ ] Documentation updated
```

---

# 31. Recommended Future Improvements

## High Priority

1. Move Socket.IO server URL to environment variables.
2. Add automated test infrastructure.
3. Add production Docker build.
4. Add robust connection/reconnection handling.
5. Add proper user-facing error states.
6. Add authentication and room authorization.
7. Define a documented signaling protocol.
8. Add browser compatibility testing.

## Medium Priority

1. Add active-speaker detection.
2. Add participant permissions.
3. Improve screen-sharing lifecycle.
4. Add network quality indicators.
5. Add structured logging.
6. Add monitoring and telemetry.
7. Improve media cleanup.

## Long Term

1. Multi-worker mediasoup support.
2. TURN server integration.
3. Recording.
4. Meeting moderation.
5. Chat persistence.
6. Meeting history.
7. Waiting room.
8. Host controls.
9. Reactions.
10. Captions / transcription.

---

# 32. Signaling Protocol Documentation

The signaling events should eventually be documented as a formal contract.

Example:

| Event | Direction | Purpose |
|---|---|---|
| `joinRoom` | Client → Server | Join a room |
| `getRoomPeers` | Client → Server | Get participants |
| `getProducers` | Client → Server | Get active producers |
| `createWebRtcTransport` | Client → Server | Create WebRTC transport |
| `transport-connect` | Client → Server | Connect producer transport |
| `transport-produce` | Client → Server | Create producer |
| `transport-recv-connect` | Client → Server | Connect consumer transport |
| `consume` | Client → Server | Create consumer |
| `consumer-resume` | Client → Server | Resume consumer |
| `new-producer` | Server → Client | Notify about new producer |
| `producer-closed` | Server → Client | Notify producer removal |
| `room-peers` | Server → Client | Update participant metadata |
| `update-user-data` | Client → Server | Update participant state |

The current client implementation already exposes enough information to formalize this protocol.

---

# 33. Architecture Decision Records

For future maintainability, significant architectural decisions should be recorded as ADRs.

Recommended ADRs:

```text
ADR-001 — Why mediasoup was selected
ADR-002 — Why Socket.IO is used for signaling
ADR-003 — Why SFU architecture was selected
ADR-004 — Media producer/consumer lifecycle
ADR-005 — Screen sharing architecture
ADR-006 — Environment configuration strategy
ADR-007 — Testing strategy
ADR-008 — Deployment strategy
```

Suggested directory:

```text
docs/
└── adr/
    ├── 001-mediasoup.md
    ├── 002-signaling.md
    ├── 003-sfu.md
    └── ...
```

---

# 34. Release Checklist

Before releasing a production version:

```text
[ ] Build succeeds
[ ] Lint succeeds
[ ] All tests pass
[ ] Environment variables verified
[ ] Signaling server reachable
[ ] mediasoup server healthy
[ ] HTTPS certificate valid
[ ] WebSocket connection verified
[ ] Camera permission tested
[ ] Microphone permission tested
[ ] Screen sharing tested
[ ] Two-user call tested
[ ] Multi-user call tested
[ ] Reconnect tested
[ ] Participant leave tested
[ ] Browser compatibility tested
[ ] Monitoring active
[ ] Error tracking active
[ ] Documentation updated
[ ] GIF evidence updated
```

---

# 35. Conclusion

Video Conference is structured as a modern browser-based real-time communication client using:

```text
Next.js
+
React
+
TypeScript
+
Tailwind CSS
+
Socket.IO
+
mediasoup-client
+
WebRTC
```

The strongest architectural aspect of the project is the separation between UI components and conferencing-specific hooks such as `useGetMedia`, `useTransport` and `useConsume`, which keeps the WebRTC/media lifecycle relatively isolated from the presentation layer.

The primary areas to address before considering the project production-ready are:

```text
Automated testing
Environment-based configuration
Production deployment
Authentication
Connection resilience
Observability
Security
Scalability
Cross-browser testing
```

This document should be treated as a living engineering document and updated whenever the signaling protocol, media architecture, deployment model or supported features change.

---

# 36. References

- Repository: `https://github.com/NavidVafaeiMajd/video-conference`
- `package.json`
- `app/page.tsx`
- `app/chat-room/page.tsx`
- `app/[components]/room/room.tsx`
- `app/[hooks]/useGetMedia.tsx`
- `app/[hooks]/useTransport.tsx`
- `app/[hooks]/useConsume.tsx`
- `Dockerfile`

The current repository implementation and file structure were reviewed directly from GitHub for this document.
