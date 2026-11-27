# TabSync – Multi-Tab Settings Synchronization

TabSync is a browser-based settings management application that synchronizes user preferences across multiple browser tabs in real time.

The application allows users to customize their appearance, language, and font size while ensuring that changes are automatically reflected across all open tabs.

## Features

- **Dark Mode:** Switch between light and dark themes.
- **Multi-language Support:** Choose between English, Hindi, French, and Spanish.
- **Font Size Control:** Adjust font size from 12px to 24px.
- **Real-Time Synchronization:** Automatically synchronize settings across browser tabs.
- **Local Storage:** Preserve user preferences even after closing and reopening the browser.
- **Conflict Resolution:** Use logical clocks and unique tab IDs to determine which update should be accepted.
- **Performance Measurement:** Measure cross-tab message delivery time in milliseconds.
- **No Flash of Wrong Theme:** Load the saved theme before the dashboard renders.

## Technologies Used

- HTML5
- CSS3
- TypeScript
- Vite
- LocalStorage API
- BroadcastChannel API

## How It Works

### 1. Local Storage
User preferences are stored in the browser's LocalStorage so that settings persist across page refreshes and browser sessions.

### 2. BroadcastChannel API
The BroadcastChannel API enables communication between browser tabs belonging to the same origin.

### 3. Conflict Resolution
TabSync uses a logical clock and unique tab IDs to order updates. When two updates have the same counter, the tab ID provides a deterministic tie-breaker.

### 4. Performance Measurement
The application records the time an update is sent and calculates the approximate message delivery time when another tab receives it.

## Installation and Setup

1. Clone the repository:

   ```bash
   git clone YOUR_GITHUB_REPOSITORY_URL
   ```

2. Navigate to the project directory:

   ```bash
   cd TabSync
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open the local URL displayed in your terminal.

## Testing

1. Open TabSync in two browser tabs.
2. Change a setting in either tab.
3. Verify that the other tab receives the update.
4. Refresh the page to verify LocalStorage persistence.
5. Check the displayed synchronization time.

## Project Objective

The objective of TabSync is to demonstrate real-time communication between browser tabs, persistent user preferences, deterministic conflict resolution, and efficient synchronization using modern web technologies.

---

**Built with TypeScript, Vite, HTML, and CSS.**