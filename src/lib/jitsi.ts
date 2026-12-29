/**
 * Jitsi Meeting Integration Utilities
 * Handles Jitsi Meet API initialization and meeting management
 */

export interface JitsiMeetingOptions {
  roomName: string;
  displayName: string;
  email?: string;
  avatarUrl?: string;
  subject?: string;
  onReady?: () => void;
  onConferenceJoined?: () => void;
  onConferenceLeft?: () => void;
  onParticipantJoined?: (id: string, displayName: string) => void;
  onParticipantLeft?: (id: string) => void;
  onDisplayNameChanged?: (id: string, displayName: string) => void;
  onError?: (error: Error) => void;
}

/**
 * Generate a unique meeting room name
 */
export const generateMeetingRoomName = (prefix: string = "nexus"): string => {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 9);
  return `${prefix}-${timestamp}-${random}`.toLowerCase();
};

/**
 * Initialize Jitsi Meet in a container element
 */
export const initJitsiMeet = (options: JitsiMeetingOptions): Promise<any> => {
  return new Promise((resolve, reject) => {
    const { roomName, displayName, email, subject, onReady, onError } = options;

    // Load the Jitsi Meet API script if not already loaded
    if (!(window as any).JitsiMeetExternalAPI) {
      const script = document.createElement("script");
      script.src = "https://meet.jit.si/external_api.js";
      script.async = true;
      script.onload = () => {
        createJitsiInstance(options, resolve, reject);
      };
      script.onerror = () => {
        const error = new Error("Failed to load Jitsi Meet API");
        onError?.(error);
        reject(error);
      };
      document.head.appendChild(script);
    } else {
      createJitsiInstance(options, resolve, reject);
    }

    onReady?.();
  });
};

/**
 * Create Jitsi Meet instance
 */
const createJitsiInstance = (
  options: JitsiMeetingOptions,
  resolve: (api: any) => void,
  reject: (error: Error) => void
) => {
  const {
    roomName,
    displayName,
    email,
    avatarUrl,
    subject,
    onConferenceJoined,
    onConferenceLeft,
    onParticipantJoined,
    onParticipantLeft,
    onDisplayNameChanged,
    onError,
  } = options;

  try {
    const JitsiMeetExternalAPI = (window as any).JitsiMeetExternalAPI;
    const containerEl = document.getElementById("jitsi-container");

    if (!containerEl) {
      throw new Error("Jitsi container element not found");
    }

    const api = new JitsiMeetExternalAPI("meet.jit.si", {
      roomName: roomName,
      width: "100%",
      height: "100%",
      parentNode: containerEl,
      configOverwrite: {
        enableWelcomePage: false,
        enableClosePage: false,
        startAudioOnly: false,
        disableSimulcast: false,
        p2p: {
          enabled: true,
        },
      },
      interfaceConfigOverwrite: {
        DEFAULT_BACKGROUND: "#1f2937",
        SHOW_JITSI_WATERMARK: false,
        SHOW_WATERMARK_FOR_GUESTS: false,
        MOBILE_APP_PROMO: false,
      },
      userInfo: {
        displayName: displayName,
        email: email,
        avatarUrl: avatarUrl,
      },
      subject: subject || "NEXUS Meeting",
    });

    // Event listeners
    api.addEventListener("readyToClose", () => {
      onConferenceLeft?.();
    });

    api.addEventListener("participantJoined", (participant: any) => {
      onParticipantJoined?.(participant.id, participant.displayName);
    });

    api.addEventListener("participantLeft", (participant: any) => {
      onParticipantLeft?.(participant.id);
    });

    api.addEventListener("displayNameChange", (data: any) => {
      onDisplayNameChanged?.(data.id, data.displayname);
    });

    api.addEventListener("conferenceJoined", () => {
      onConferenceJoined?.();
    });

    resolve(api);
  } catch (error) {
    const err = error instanceof Error ? error : new Error(String(error));
    onError?.(err);
    reject(err);
  }
};

/**
 * Generate Jitsi meeting URL
 */
export const generateJitsiMeetingUrl = (roomName: string, params?: Record<string, string>): string => {
  const baseUrl = "https://meet.jit.si";
  const url = new URL(`${baseUrl}/${roomName}`);
  
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      url.searchParams.append(key, value);
    });
  }

  return url.toString();
};

/**
 * Dispose/close Jitsi instance
 */
export const disposeJitsiInstance = (api: any): void => {
  if (api) {
    try {
      api.dispose();
    } catch (error) {
      console.error("Error disposing Jitsi instance:", error);
    }
  }
};

/**
 * Format duration in seconds to readable string
 */
export const formatDuration = (seconds: number): string => {
  if (!seconds) return "0s";
  
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  const parts = [];
  if (hours > 0) parts.push(`${hours}h`);
  if (minutes > 0) parts.push(`${minutes}m`);
  if (secs > 0) parts.push(`${secs}s`);

  return parts.join(" ");
};

/**
 * Execute command on Jitsi API
 */
export const executeJitsiCommand = (api: any, command: string, args?: any[]): void => {
  if (api && typeof api.executeCommand === "function") {
    try {
      api.executeCommand(command, ...(args || []));
    } catch (error) {
      console.error(`Error executing Jitsi command: ${command}`, error);
    }
  }
};
