"use client";

import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { useAuth } from "@/context/auth-context.jsx";
import API from "@/lib/axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertCircle, Send, Loader2, Volume2, Mic, MicOff } from "lucide-react";

const API_MAPPING = {
  "api:action_get_temperature": { method: "GET", endpoint: "/api/crops/temperature" },
  "api:action_get_moisture": { method: "GET", endpoint: "/api/crops/moisture" },
  "api:action_get_humidity": { method: "GET", endpoint: "/api/crops/humidity" },
  "api:action_turn_on_motor": { method: "PUT", endpoint: "/api/crops/turn-on" },
  "api:action_turn_off_motor": { method: "PUT", endpoint: "/api/crops/turn-off" },
  "api:action_get_pump_status": { method: "GET", endpoint: "/api/crops/motor/status" },
  "api:action_set_auto_mode": { method: "PUT", endpoint: "/api/crops/switch/automatic" },
  "api:action_set_manual_mode": { method: "PUT", endpoint: "/api/crops/switch/manual" },
  "api:action_manual_choice_on": { method: "PUT", endpoint: "/api/crops/manual-on" },
  "api:action_manual_choice_off": { method: "PUT", endpoint: "/api/crops/manual-off" },
};

// Text-to-speech helper function (defined outside component but called from it)
// Will be wrapped in useCallback inside the component

export function ChatbotSection({ crops }) {
  const { user } = useAuth();
  const [selectedCrop, setSelectedCrop] = useState("");
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [cropDetails, setCropDetails] = useState(null);
  const [sendingMessage, setSendingMessage] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [recognitionRef] = useState(
    typeof window !== "undefined" && ("webkitSpeechRecognition" in window || "SpeechRecognition" in window)
      ? new (window.webkitSpeechRecognition || window.SpeechRecognition)()
      : null
  );
  const scrollRef = useRef(null);
  const autoSendTimeoutRef = useRef(null);

  // Auto-select crop if only one exists
  useEffect(() => {
    if (crops.length === 1 && !selectedCrop) {
      setSelectedCrop(crops[0].id || crops[0]._id);
    }
  }, [crops, selectedCrop]);

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  // Fetch crop details when selected
  useEffect(() => {
    if (selectedCrop) {
      fetchCropDetails(selectedCrop);
    }
  }, [selectedCrop]);

  const fetchCropDetails = async (cropId) => {
    try {
      setLoading(true);
      const res = await API.get(`/api/crops/${cropId}`);
      setCropDetails(res.data);
      setMessages([]);
    } catch (error) {
      console.error("[v0] Error fetching crop details:", error);
      setMessages([
        {
          type: "error",
          text: "Failed to load crop details. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const speakMessage = (text) => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.95;
      utterance.pitch = 1;
      utterance.volume = 1;
      utterance.lang = "en-US";
      
      // Use best available voice
      const voices = window.speechSynthesis.getVoices();
      if (voices.length > 0) {
        const bestVoice = voices.find((v) => v.lang.includes("en-US") && v.name.includes("Google"))
          || voices.find((v) => v.lang.includes("en-US"))
          || voices[0];
        utterance.voice = bestVoice;
      }
      
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      
      window.speechSynthesis.speak(utterance);
    }
  };

  const sendVoiceMessage = async (voiceText) => {
    if (!voiceText.trim() || !selectedCrop || !user) return;

    setSendingMessage(true);
    setMessages((prev) => [...prev, { type: "user", text: voiceText }]);

    try {
      const rasaResponse = await axios.post(
        "http://localhost:5005/webhooks/rest/webhook",
        {
          sender: user.id || user.userId,
          message: voiceText,
        }
      );

      if (Array.isArray(rasaResponse.data)) {
        for (const botMsg of rasaResponse.data) {
          if (botMsg.text.startsWith("api:")) {
            const actionKey = botMsg.text;
            const apiResult = await executeApiAction(actionKey, selectedCrop);
            if (apiResult) {
              setMessages((prev) => [
                ...prev,
                { type: "bot", text: apiResult, isAction: false },
              ]);
              speakMessage(apiResult);
            }
          } else {
            setMessages((prev) => [...prev, { type: "bot", text: botMsg.text }]);
            speakMessage(botMsg.text);
          }
        }
      }
    } catch (error) {
      console.error("[v0] Chatbot error:", error);
      setMessages((prev) => [
        ...prev,
        {
          type: "error",
          text: `Error: ${error.message}. Make sure Rasa chatbot is running on localhost:5005`,
        },
      ]);
    } finally {
      setSendingMessage(false);
    }
  };

  const startListening = () => {
    if (!recognitionRef) return;
    
    recognitionRef.continuous = false;
    recognitionRef.interimResults = true;
    recognitionRef.lang = "en-US";
    
    let finalTranscript = "";
    
    recognitionRef.onstart = () => setIsListening(true);
    
    recognitionRef.onresult = (event) => {
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript + " ";
        } else {
          interim += transcript;
        }
      }
      
      // If we got final results, set up auto-send
      if (event.results[event.results.length - 1].isFinal && finalTranscript.trim()) {
        // Clear existing timeout
        if (autoSendTimeoutRef.current) {
          clearTimeout(autoSendTimeoutRef.current);
        }
        
        // Auto-send after 1.5 seconds of gap/silence
        autoSendTimeoutRef.current = setTimeout(() => {
          const textToSend = finalTranscript.trim();
          if (textToSend && selectedCrop && user) {
            sendVoiceMessage(textToSend);
            finalTranscript = "";
          }
        }, 1500);
      }
    };
    
    recognitionRef.onend = () => {
      setIsListening(false);
    };
    recognitionRef.onerror = (event) => {
      // Ignore "aborted" error as it's expected when user stops listening
      if (event.error !== "aborted") {
        console.error("[v0] Speech recognition error:", event.error);
      }
      setIsListening(false);
      if (autoSendTimeoutRef.current) {
        clearTimeout(autoSendTimeoutRef.current);
      }
    };
    
    recognitionRef.start();
  };

  const stopListening = () => {
    if (recognitionRef) {
      recognitionRef.abort();
      setIsListening(false);
    }
    if (autoSendTimeoutRef.current) {
      clearTimeout(autoSendTimeoutRef.current);
    }
  };

  const executeApiAction = async (actionKey, cropId) => {
    const apiConfig = API_MAPPING[actionKey];
    if (!apiConfig) return null;

    try {
      const token = localStorage.getItem("token");
      const config = {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      };

      let response;
      const url = `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}${apiConfig.endpoint}/${cropId}`;

      if (apiConfig.method === "GET") {
        response = await axios.get(url, config);
      } else if (apiConfig.method === "PUT") {
        response = await axios.put(url, {}, config);
      }

      return response.data?.message || response.data?.text || JSON.stringify(response.data);
    } catch (error) {
      console.error("[v0] API action error:", error);
      return `Error executing action: ${error.response?.data?.message || error.message}`;
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!inputValue.trim() || !selectedCrop || !user) return;

    const userMessage = inputValue.trim();
    setInputValue("");
    setSendingMessage(true);

    // Add user message to chat
    setMessages((prev) => [...prev, { type: "user", text: userMessage }]);

    try {
      // Send to Rasa chatbot
      const rasaResponse = await axios.post(
        `${process.env.NEXT_PUBLIC_CHATBOT_API_URL || "http://localhost:5005/webhooks/rest/webhook"}`,
        {
          sender: user.userId,
          message: userMessage,
        }
      );

      if (Array.isArray(rasaResponse.data)) {
        for (const botMsg of rasaResponse.data) {
          if (botMsg.text.startsWith("api:")) {
            // Extract action key and execute silently (don't show "Executing..." message)
            const actionKey = botMsg.text;

            // Execute API action
            const apiResult = await executeApiAction(actionKey, selectedCrop);
            if (apiResult) {
              setMessages((prev) => [
                ...prev,
                { type: "bot", text: apiResult, isAction: false },
              ]);
              
              // Speak the response
              speakMessage(apiResult);
            }
          } else {
            // Normal text message
            setMessages((prev) => [...prev, { type: "bot", text: botMsg.text }]);
            
            // Speak the message
            speakMessage(botMsg.text);
          }
        }
      }
    } catch (error) {
      console.error("[v0] Chatbot error:", error);
      setMessages((prev) => [
        ...prev,
        {
          type: "error",
          text: `Error: ${error.message}. Make sure Rasa chatbot is running on localhost:5005`,
        },
      ]);
    } finally {
      setSendingMessage(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        <div>
          <label className="text-sm font-medium text-foreground">
            Select Crop
          </label>
          <Select value={selectedCrop} onValueChange={setSelectedCrop}>
            <SelectTrigger className="mt-2">
              <SelectValue placeholder="Choose a crop to start chatting..." />
            </SelectTrigger>
            <SelectContent>
              {crops.map((crop) => (
                <SelectItem key={crop.id || crop._id} value={crop.id || crop._id}>
                  {crop.cropType} - Planted:{" "}
                  {new Date(crop.datePlanted).toLocaleDateString()}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>


      </div>

      {selectedCrop && (
        <div className="flex flex-col gap-0 h-[600px] border rounded-lg bg-background overflow-hidden">
          <ScrollArea className="flex-1 w-full">
            <div className="flex flex-col gap-3 p-4 w-full">
              {messages.length === 0 && (
                <div className="flex items-center justify-center h-32 text-muted-foreground text-sm">
                  Start chatting with your agriculture assistant...
                </div>
              )}
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${
                    msg.type === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg text-sm break-words ${
                      msg.type === "user"
                        ? "bg-primary text-primary-foreground"
                        : msg.type === "error"
                        ? "bg-destructive/20 text-destructive"
                        : msg.isAction
                        ? "bg-accent/50 text-foreground border border-accent"
                        : "bg-secondary text-foreground"
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
              <div ref={scrollRef} />
            </div>
          </ScrollArea>

          <form
            onSubmit={sendMessage}
            className="flex gap-2 p-4 border-t bg-background flex-shrink-0"
          >
            <Input
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Ask for crop advice or click mic to speak..."
              disabled={!selectedCrop || loading || sendingMessage || isListening}
              className="flex-1"
            />
            {recognitionRef && (
              <Button
                type="button"
                onClick={isListening ? stopListening : startListening}
                disabled={!selectedCrop || loading}
                variant={isListening ? "destructive" : "outline"}
                className="px-4"
                title={isListening ? "Stop listening" : "Speak to ask"}
              >
                {isListening ? (
                  <MicOff className="w-4 h-4" />
                ) : (
                  <Mic className="w-4 h-4" />
                )}
              </Button>
            )}
            <Button
              type="button"
              onClick={() => {
                if (isSpeaking) {
                  window.speechSynthesis.cancel();
                  setIsSpeaking(false);
                } else if (messages.length > 0) {
                  const lastBotMessage = [...messages].reverse().find((m) => m.type === "bot");
                  if (lastBotMessage) {
                    speakMessage(lastBotMessage.text);
                  }
                }
              }}
              disabled={!selectedCrop}
              variant={isSpeaking ? "destructive" : "outline"}
              className="px-4"
              title={isSpeaking ? "Stop speaking" : "Repeat last message"}
            >
              <Volume2 className="w-4 h-4" />
            </Button>
            <Button
              type="submit"
              disabled={!selectedCrop || loading || sendingMessage || !inputValue.trim()}
              className="px-4"
            >
              {sendingMessage ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
            </Button>
          </form>
        </div>
      )}

      {!selectedCrop && (
        <Card className="p-8 border-dashed flex flex-col items-center justify-center gap-2 text-center">
          <AlertCircle className="w-8 h-8 text-muted-foreground" />
          <p className="text-muted-foreground">
            Please select a crop to start chatting with the agriculture assistant.
          </p>
        </Card>
      )}
    </div>
  );
}
