import { useEffect, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { disposeJitsiInstance, initJitsiMeet, type JitsiMeetingOptions } from "@/lib/jitsi";
import { X } from "lucide-react";

interface JitsiMeetComponentProps {
  roomName: string;
  displayName: string;
  email?: string;
  subject?: string;
  onClose?: () => void;
  onConferenceJoined?: () => void;
  onConferenceLeft?: () => void;
  fullScreen?: boolean;
}

export default function JitsiMeetComponent({
  roomName,
  displayName,
  email,
  subject,
  onClose,
  onConferenceJoined,
  onConferenceLeft,
  fullScreen = true,
}: JitsiMeetComponentProps) {
  const jitsiApiRef = useRef<any>(null);
  const isInitializedRef = useRef(false);

  useEffect(() => {
    if (isInitializedRef.current) return;
    isInitializedRef.current = true;

    const meetingOptions: JitsiMeetingOptions = {
      roomName,
      displayName,
      email,
      subject,
      onReady: () => {
        console.log("Jitsi Meet ready");
      },
      onConferenceJoined: () => {
        console.log("Joined conference");
        onConferenceJoined?.();
      },
      onConferenceLeft: () => {
        console.log("Left conference");
        onConferenceLeft?.();
        onClose?.();
      },
      onParticipantJoined: (id: string, displayName: string) => {
        console.log(`Participant joined: ${displayName}`);
      },
      onParticipantLeft: (id: string) => {
        console.log(`Participant left: ${id}`);
      },
      onError: (error: Error) => {
        console.error("Jitsi error:", error);
      },
    };

    initJitsiMeet(meetingOptions)
      .then((api) => {
        jitsiApiRef.current = api;
      })
      .catch((error) => {
        console.error("Failed to initialize Jitsi:", error);
      });

    return () => {
      if (jitsiApiRef.current) {
        disposeJitsiInstance(jitsiApiRef.current);
        jitsiApiRef.current = null;
      }
    };
  }, [roomName, displayName, email, subject, onClose, onConferenceJoined, onConferenceLeft]);

  const handleClose = useCallback(() => {
    if (jitsiApiRef.current) {
      disposeJitsiInstance(jitsiApiRef.current);
      jitsiApiRef.current = null;
    }
    onClose?.();
  }, [onClose]);

  if (fullScreen) {
    return (
      <div className="fixed inset-0 bg-black z-50 flex flex-col">
        <div className="flex justify-between items-center p-4 bg-slate-900">
          <h3 className="text-white font-semibold">{subject || "Live Meeting"}</h3>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleClose}
            className="text-white hover:bg-slate-700"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>
        <div id="jitsi-container" className="flex-1" />
      </div>
    );
  }

  return (
    <Card className="w-full h-full overflow-hidden">
      <div className="relative w-full h-full">
        <Button
          variant="ghost"
          size="icon"
          onClick={handleClose}
          className="absolute top-2 right-2 z-10 bg-slate-900/50 hover:bg-slate-900/70 text-white"
        >
          <X className="h-5 w-5" />
        </Button>
        <div id="jitsi-container" className="w-full h-full" />
      </div>
    </Card>
  );
}
