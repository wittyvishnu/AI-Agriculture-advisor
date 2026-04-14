"use client";

import { useEffect, useState, useCallback } from "react";
import { CropMonitor } from "@/components/crop-monitor.jsx";
import { ChatbotSection } from "@/components/chatbot-section.jsx";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import API from "@/lib/axios";
import { MessageCircle, Settings } from "lucide-react";

export default function PanelPage() {
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchCrops = useCallback(async () => {
    setLoading(true);
    try {
      const res = await API.get("/api/crops");
      setCrops(res.data);
    } catch {
      setCrops([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCrops();
  }, [fetchCrops]);

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground text-balance">
          Control Panel
        </h1>
        <p className="text-muted-foreground mt-1">
          Manage your crops and get smart agricultural advice
        </p>
      </div>

      <Tabs defaultValue="monitor" className="w-full">
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="monitor" className="gap-2">
            <Settings className="w-4 h-4" />
            <span>Crop Monitor</span>
          </TabsTrigger>
          <TabsTrigger value="chatbot" className="gap-2">
            <MessageCircle className="w-4 h-4" />
            <span>AI Advisor</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="monitor" className="mt-6">
          <CropMonitor crops={crops} loading={loading} />
        </TabsContent>

        <TabsContent value="chatbot" className="mt-6">
          <ChatbotSection crops={crops} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
