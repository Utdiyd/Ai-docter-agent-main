"use client"

/**
 * Web Speech API implementation for Speech-to-Text (FREE, no API key needed)
 * This is a browser built-in API that works offline
 */
export class WebSpeechRecognition {
  private recognition: any;
  private isListening: boolean = false;
  private onTranscriptCallback?: (transcript: string, isFinal: boolean) => void;
  private onErrorCallback?: (error: string) => void;

  constructor() {
    // Check if Web Speech API is available
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      
      if (!SpeechRecognition) {
        throw new Error("Web Speech API is not supported in this browser. Please use Chrome, Edge, or Safari.");
      }

      this.recognition = new SpeechRecognition();
      this.setupRecognition();
    }
  }

  private setupRecognition() {
    if (!this.recognition) return;

    // Configure recognition settings
    this.recognition.continuous = true; // Keep listening
    this.recognition.interimResults = true; // Get partial results
    this.recognition.lang = 'en-US'; // Language

    // Event handlers
    this.recognition.onresult = (event: any) => {
      let interimTranscript = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        
        if (event.results[i].isFinal) {
          finalTranscript += transcript + ' ';
        } else {
          interimTranscript += transcript;
        }
      }

      // Call callback with interim results
      if (interimTranscript && this.onTranscriptCallback) {
        this.onTranscriptCallback(interimTranscript.trim(), false);
      }

      // Call callback with final results
      if (finalTranscript && this.onTranscriptCallback) {
        this.onTranscriptCallback(finalTranscript.trim(), true);
      }
    };

    this.recognition.onerror = (event: any) => {
      let errorMessage = 'Speech recognition error occurred';
      
      switch (event.error) {
        case 'no-speech':
          errorMessage = 'No speech detected. Please try again.';
          break;
        case 'audio-capture':
          errorMessage = 'Microphone not found or access denied.';
          break;
        case 'not-allowed':
          errorMessage = 'Microphone permission denied. Please allow microphone access.';
          break;
        case 'network':
          errorMessage = 'Network error occurred.';
          break;
        default:
          errorMessage = `Speech recognition error: ${event.error}`;
      }

      if (this.onErrorCallback) {
        this.onErrorCallback(errorMessage);
      }
    };

    this.recognition.onend = () => {
      // Auto-restart if we're still supposed to be listening
      if (this.isListening) {
        try {
          this.recognition.start();
        } catch (error) {
          // Recognition might already be starting
          console.log('Recognition restart:', error);
        }
      }
    };
  }

  public start(onTranscript: (transcript: string, isFinal: boolean) => void, onError: (error: string) => void) {
    if (!this.recognition) {
      onError("Web Speech API is not supported in this browser.");
      return;
    }

    this.onTranscriptCallback = onTranscript;
    this.onErrorCallback = onError;
    this.isListening = true;

    try {
      this.recognition.start();
    } catch (error: any) {
      if (error.message && error.message.includes('already started')) {
        // Already started, ignore
        return;
      }
      onError(`Failed to start speech recognition: ${error.message}`);
    }
  }

  public stop() {
    this.isListening = false;
    
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch (error) {
        // Ignore errors when stopping
      }
    }
  }

  public isSupported(): boolean {
    if (typeof window === 'undefined') return false;
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    return !!SpeechRecognition;
  }
}


