import React, { useState, useRef } from "react";
import { Mic, MicOff } from "lucide-react";

interface VoiceMicButtonProps {
  onTranscript: (text: string) => void;
  lang?: "en-IN" | "kn-IN" | "hi-IN";
}

export const VoiceMicButton: React.FC<VoiceMicButtonProps> = ({
  onTranscript,
  lang = "en-IN",
}) => {
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  const toggleListening = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Voice input isn't supported in this browser. Try Chrome or Edge.");
      return;
    }

    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = lang;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);
    recognition.onerror = () => setListening(false);

    recognition.onresult = (event: any) => {
      const spoken = event.results?.[0]?.[0]?.transcript;
      if (spoken) {
        onTranscript(spoken);
      }
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  return (
    <button
      type="button"
      onClick={toggleListening}
      title={listening ? "Stop listening" : "Speak to type"}
      className={`inline-flex items-center justify-center rounded-xl border px-3 py-2 text-sm font-medium transition cursor-pointer ${
        listening
          ? "border-red-300 bg-red-50 text-red-600 animate-pulse"
          : "border-slate-300 bg-slate-50 text-slate-700 hover:bg-slate-100"
      }`}
    >
      {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
    </button>
  );
};