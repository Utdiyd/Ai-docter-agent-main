"use client"
import { useEffect, useRef, useState } from 'react';
import { WebSpeechRecognition } from '../services/webSpeechToText';

interface WindowWithWebkitAudioContext extends Window {
  webkitAudioContext: typeof AudioContext;
}

interface AudioProcessorProps {
  isCallActive: boolean;
  isListening: boolean;
  onTranscriptReceived: (transcript: string, isFinal: boolean) => void;
  onError: (error: string) => void;
}

const AudioProcessor = ({
  isCallActive,
  isListening,
  onTranscriptReceived,
  onError
}: AudioProcessorProps) => {

  // Web Speech API (FREE - primary method)
  const webSpeechRef = useRef<WebSpeechRecognition | null>(null);
  const [useWebSpeech, setUseWebSpeech] = useState(true);

  // AssemblyAI (PAID - fallback if API key is provided)
  const audioContextRef = useRef<AudioContext | null>(null);
  const microphoneStreamRef = useRef<MediaStream | null>(null);
  const assemblySocketRef = useRef<WebSocket | null>(null);
  const processorNodeRef = useRef<ScriptProcessorNode | null>(null);
  const audioSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const [isAssemblyConnected, setIsAssemblyConnected] = useState(false);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const reconnectAttemptsRef = useRef(0);
  const MAX_RECONNECT_ATTEMPTS = 5;


  // Initialize speech recognition on mount
  useEffect(() => {
    // Check if Web Speech API is available (FREE option)
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      
      if (SpeechRecognition) {
        // Use Web Speech API (FREE)
        try {
          webSpeechRef.current = new WebSpeechRecognition();
          setUseWebSpeech(true);
          console.log("Using Web Speech API (FREE) for speech recognition");
        } catch (error) {
          console.error("Failed to initialize Web Speech API:", error);
          // Fallback to AssemblyAI if available
          checkAssemblyAI();
        }
      } else {
        // Web Speech API not available, try AssemblyAI
        console.log("Web Speech API not available, checking for AssemblyAI...");
        checkAssemblyAI();
      }
    }

    return () => {
      cleanupAudio();
    };
  }, []);

  // Check if AssemblyAI API key is available
  const checkAssemblyAI = () => {
    const assemblyAIKey = process.env.NEXT_PUBLIC_ASSEMBLYAI_API_KEY;
    if (assemblyAIKey && assemblyAIKey !== 'your_assemblyai_api_key_here') {
      setUseWebSpeech(false);
      console.log("AssemblyAI API key found, using AssemblyAI for speech recognition");
    } else {
      onError("No speech recognition service available. Please use Chrome, Edge, or Safari browser, or configure AssemblyAI API key.");
    }
  };

  // Initialize audio for AssemblyAI
  useEffect(() => {
    if (isCallActive && !useWebSpeech && !audioContextRef.current) {
      initializeAudio();
    }
  }, [isCallActive, useWebSpeech]);

  // Connect to AssemblyAI if using it
  useEffect(() => {
    if (isCallActive && !useWebSpeech && !assemblySocketRef.current) {
      connectToAssemblyAI();
    }
  }, [isCallActive, useWebSpeech]);

  // Handle listening state
  useEffect(() => {
    if (isCallActive) {
      if (isListening) {
        if (useWebSpeech && webSpeechRef.current) {
          // Start Web Speech API
          webSpeechRef.current.start(onTranscriptReceived, onError);
        } else {
          // Start AssemblyAI
          startAudioProcessing();
        }
      } else {
        if (useWebSpeech && webSpeechRef.current) {
          // Stop Web Speech API
          webSpeechRef.current.stop();
        } else {
          // Stop AssemblyAI
          stopAudioProcessing();
        }
      }
    }
  }, [isCallActive, isListening, useWebSpeech]);


  useEffect(() => {
    if (isCallActive && !isAssemblyConnected && reconnectAttemptsRef.current < MAX_RECONNECT_ATTEMPTS) {
      reconnectTimeoutRef.current = setTimeout(() => {
        connectToAssemblyAI();
        reconnectAttemptsRef.current++;
      }, 2000);
    }

    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
    };
  }, [isCallActive, isAssemblyConnected]);

  const initializeAudio = async () => {
    try {

      const AudioContextClass = window.AudioContext ||
        ((window as unknown as WindowWithWebkitAudioContext).webkitAudioContext);
      audioContextRef.current = new AudioContextClass();


      microphoneStreamRef.current = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          channelCount: 1,
          sampleRate: 44100
        }
      });

    } catch {
      onError("Could not access microphone. Please check permissions.");
    }
  };

  const connectToAssemblyAI = async () => {
    const token = process.env.NEXT_PUBLIC_ASSEMBLYAI_API_KEY;

    if (!token) {
      onError("AssemblyAI API key is missing. Please check your environment variables.");
      return;
    }

    try {

      if (assemblySocketRef.current) {
        assemblySocketRef.current.close();
        assemblySocketRef.current = null;
      }


      assemblySocketRef.current = new WebSocket(`wss:api.assemblyai.com/v2/realtime/ws?sample_rate=16000`);

      assemblySocketRef.current.onopen = () => {
        setIsAssemblyConnected(true);
        reconnectAttemptsRef.current = 0;


        if (assemblySocketRef.current) {
          assemblySocketRef.current.send(JSON.stringify({
            token: token,
            expires_at: new Date(Date.now() + 60 * 60 * 1000).toISOString()
          }));
        }
      };

      assemblySocketRef.current.onmessage = (message) => {
        const data = JSON.parse(message.data);

        if (data.message_type === 'FinalTranscript') {
          onTranscriptReceived(data.text, true);
        } else if (data.message_type === 'PartialTranscript') {
          if (data.text && data.text.trim() !== "") {
            onTranscriptReceived(data.text, false);
          }
        } else if (data.message_type === 'SessionBegins') {
        } else if (data.message_type === 'Error') {
          onError(`Speech recognition error: ${data.error || 'Unknown error'}`);
        }
      };

      assemblySocketRef.current.onerror = () => setIsAssemblyConnected(false);

      assemblySocketRef.current.onclose = () => {
        setIsAssemblyConnected(false);
      };
    } catch {
      onError("Failed to connect to speech recognition service.");
      setIsAssemblyConnected(false);
    }
  };

  const startAudioProcessing = () => {
    if (!isCallActive || !isAssemblyConnected) {
      return;
    }


    if (microphoneStreamRef.current && audioContextRef.current && assemblySocketRef.current?.readyState === WebSocket.OPEN) {
      try {

        if (audioContextRef.current.state === 'suspended') {
          audioContextRef.current.resume();
        }


        if (!audioSourceRef.current) {
          audioSourceRef.current = audioContextRef.current.createMediaStreamSource(microphoneStreamRef.current);
        }

        if (!processorNodeRef.current) {

          processorNodeRef.current = audioContextRef.current.createScriptProcessor(4096, 1, 1);

          processorNodeRef.current.onaudioprocess = (e) => {
            if (assemblySocketRef.current?.readyState === WebSocket.OPEN && isListening) {
              const inputData = e.inputBuffer.getChannelData(0);
              const downsampledBuffer = downsampleBuffer(inputData, 44100, 16000);
              const pcmData = convertFloat32ToInt16(downsampledBuffer);
              assemblySocketRef.current.send(pcmData);
            }
          };
        }


        audioSourceRef.current.connect(processorNodeRef.current);
        processorNodeRef.current.connect(audioContextRef.current.destination);

      } catch {
        onError("Failed to start audio processing. Please try again.");
      }
    } else {
      if (!assemblySocketRef.current || assemblySocketRef.current.readyState !== WebSocket.OPEN) {

        connectToAssemblyAI();
      }
    }
  };

  const stopAudioProcessing = () => {

    if (processorNodeRef.current && audioSourceRef.current) {
      try {
        audioSourceRef.current.disconnect(processorNodeRef.current);
        processorNodeRef.current.disconnect();
      } catch {
      }
    }
  };

  const cleanupAudio = () => {
    // Cleanup Web Speech API
    if (webSpeechRef.current) {
      webSpeechRef.current.stop();
      webSpeechRef.current = null;
    }

    // Cleanup AssemblyAI
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }

    if (assemblySocketRef.current) {
      assemblySocketRef.current.close();
      assemblySocketRef.current = null;
      setIsAssemblyConnected(false);
    }

    if (microphoneStreamRef.current) {
      microphoneStreamRef.current.getTracks().forEach(track => track.stop());
      microphoneStreamRef.current = null;
    }

    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }

    if (processorNodeRef.current) {
      try {
        processorNodeRef.current.disconnect();
      } catch {
      }
      processorNodeRef.current = null;
    }

    if (audioSourceRef.current) {
      try {
        audioSourceRef.current.disconnect();
      } catch {
      }
      audioSourceRef.current = null;
    }

    reconnectAttemptsRef.current = 0;
  };


  const downsampleBuffer = (buffer: Float32Array, sampleRate: number, outSampleRate: number): Float32Array => {
    if (outSampleRate === sampleRate) {
      return buffer;
    }

    const sampleRateRatio = sampleRate / outSampleRate;
    const newLength = Math.round(buffer.length / sampleRateRatio);
    const result = new Float32Array(newLength);

    let offsetResult = 0;
    let offsetBuffer = 0;

    while (offsetResult < result.length) {
      const nextOffsetBuffer = Math.round((offsetResult + 1) * sampleRateRatio);
      let accum = 0, count = 0;

      for (let i = offsetBuffer; i < nextOffsetBuffer && i < buffer.length; i++) {
        accum += buffer[i];
        count++;
      }

      result[offsetResult] = accum / count;
      offsetResult++;
      offsetBuffer = nextOffsetBuffer;
    }

    return result;
  };


  const convertFloat32ToInt16 = (buffer: Float32Array): Int16Array => {
    const length = buffer.length;
    const buf = new Int16Array(length);

    for (let i = 0; i < length; i++) {
      buf[i] = Math.min(1, buffer[i]) * 0x7FFF;
    }

    return buf;
  };

  return null;
};

export default AudioProcessor; 