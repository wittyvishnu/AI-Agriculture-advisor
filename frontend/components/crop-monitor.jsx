"use client";

import { useEffect, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertCircle, Droplet, Thermometer, Zap, ToggleLeft, ToggleRight, Loader2, AlertTriangle } from "lucide-react";
import API from "@/lib/axios";
import { toast } from "sonner";

export function CropMonitor({ crops, loading: cropsLoading }) {
  const [selectedCrop, setSelectedCrop] = useState("");
  const [cropDetails, setCropDetails] = useState(null);
  const [sensorData, setSensorData] = useState(null);
  const [pumpStatus, setPumpStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [sensorLoading, setSensorLoading] = useState(false);
  const [updatingSwitch, setUpdatingSwitch] = useState(false);

  // Auto-select crop if only one exists
  useEffect(() => {
    if (crops.length === 1 && !selectedCrop) {
      setSelectedCrop(crops[0].id || crops[0]._id);
    }
  }, [crops, selectedCrop]);

  // Fetch crop details when selected
  useEffect(() => {
    if (selectedCrop) {
      fetchCropDetails(selectedCrop);
    }
  }, [selectedCrop]);

  // Set up sensor data polling every 10 seconds
  useEffect(() => {
    if (!selectedCrop) return;

    const fetchSensorData = async () => {
      try {
        setSensorLoading(true);
        const res = await API.get(`/api/crops/sensor/${selectedCrop}`);
        setSensorData(res.data);
      } catch (error) {
        console.error("[v0] Sensor data error:", error);
        setSensorData(null);
      } finally {
        setSensorLoading(false);
      }
    };

    // Fetch immediately
    fetchSensorData();

    // Set interval for every 10 seconds
    const interval = setInterval(fetchSensorData, 10000);

    return () => clearInterval(interval);
  }, [selectedCrop]);

  // Fetch pump status when crop details change
  useEffect(() => {
    if (selectedCrop && cropDetails) {
      fetchPumpStatus(selectedCrop);
    }
  }, [selectedCrop, cropDetails]);

  const fetchCropDetails = async (cropId) => {
    try {
      setLoading(true);
      const res = await API.get(`/api/crops/${cropId}`);
      setCropDetails(res.data);
    } catch (error) {
      console.error("[v0] Error fetching crop details:", error);
      toast.error("Failed to load crop details");
    } finally {
      setLoading(false);
    }
  };

  const fetchPumpStatus = async (cropId) => {
    try {
      const res = await API.get(`/api/crops/motor/status/${cropId}`);
      setPumpStatus(res.data.status);
    } catch (error) {
      console.error("[v0] Error fetching pump status:", error);
    }
  };

  const reloadAllData = useCallback(async (cropId) => {
    await fetchCropDetails(cropId);
    await fetchPumpStatus(cropId);
  }, []);

  const handleModeSwitch = async (newMode) => {
    if (!selectedCrop) return;
    
    try {
      setUpdatingSwitch(true);
      const endpoint = newMode === "Automatic" 
        ? `/api/crops/switch/automatic/${selectedCrop}`
        : `/api/crops/switch/manual/${selectedCrop}`;
      
      await API.put(endpoint, {});
      toast.success(`Switched to ${newMode} mode`);
      await reloadAllData(selectedCrop);
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to switch mode");
    } finally {
      setUpdatingSwitch(false);
    }
  };

  const handleManualChoice = async (choice) => {
    if (!selectedCrop) return;

    try {
      setUpdatingSwitch(true);
      const endpoint = choice
        ? `/api/crops/manual-on/${selectedCrop}`
        : `/api/crops/manual-off/${selectedCrop}`;
      
      await API.put(endpoint, {});
      toast.success(`Manual choice ${choice ? "enabled" : "disabled"}`);
      await reloadAllData(selectedCrop);
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to update manual choice");
    } finally {
      setUpdatingSwitch(false);
    }
  };

  const handleMotorToggle = async (turnOn) => {
    if (!selectedCrop) return;

    try {
      setUpdatingSwitch(true);
      const endpoint = turnOn
        ? `/api/crops/turn-on/${selectedCrop}`
        : `/api/crops/turn-off/${selectedCrop}`;
      
      await API.put(endpoint, {});
      toast.success(`Motor ${turnOn ? "turned on" : "turned off"}`);
      await reloadAllData(selectedCrop);
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to toggle motor");
    } finally {
      setUpdatingSwitch(false);
    }
  };

  if (cropsLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <label className="text-sm font-medium text-foreground">Select Crop to Monitor</label>
        <Select value={selectedCrop} onValueChange={setSelectedCrop}>
          <SelectTrigger className="mt-2">
            <SelectValue placeholder="Choose a crop to monitor..." />
          </SelectTrigger>
          <SelectContent>
            {crops.map((crop) => (
              <SelectItem key={crop.id || crop._id} value={crop.id || crop._id}>
                {crop.cropType} - {new Date(crop.datePlanted).toLocaleDateString()}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {selectedCrop && loading ? (
        <Card>
          <CardContent className="flex items-center justify-center py-12">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
          </CardContent>
        </Card>
      ) : selectedCrop && cropDetails ? (
        <div className="space-y-6">
          {/* Crop Details Card */}
          <Card>
            <CardHeader>
              <CardTitle>{cropDetails.cropType}</CardTitle>
              <CardDescription>Planted on {new Date(cropDetails.datePlanted).toLocaleDateString()}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Crop Age</p>
                  <p className="font-medium text-lg">{cropDetails.cropDays} days</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Mode</p>
                  <p className="font-medium text-lg">{cropDetails.type}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Manual Choice</p>
                  <p className="font-medium text-lg">{cropDetails.manualChoice ? "Enabled" : "Disabled"}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Sensor Readings Card */}
          {sensorData ? (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Thermometer className="w-5 h-5" />
                  Sensor Readings
                  {sensorLoading && <Loader2 className="w-4 h-4 animate-spin ml-auto" />}
                </CardTitle>
                <CardDescription>Real-time environmental data</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Temperature */}
                  <div className="p-4 rounded-lg bg-orange-50 dark:bg-orange-950 border border-orange-200 dark:border-orange-800">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Temperature</p>
                        <p className="text-2xl font-bold">{sensorData.temperature}°C</p>
                      </div>
                      <Thermometer className="w-8 h-8 text-orange-500" />
                    </div>
                  </div>

                  {/* Humidity */}
                  <div className="p-4 rounded-lg bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Humidity</p>
                        <p className="text-2xl font-bold">{sensorData.humidity}%</p>
                      </div>
                      <Droplet className="w-8 h-8 text-blue-500" />
                    </div>
                  </div>

                  {/* Soil Moisture */}
                  <div className="p-4 rounded-lg bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Soil Moisture</p>
                        <p className="text-2xl font-bold">{sensorData.soilMoisture}</p>
                      </div>
                      <Droplet className="w-8 h-8 text-green-500" />
                    </div>
                  </div>
                </div>

                {/* AI Recommendation */}
                {sensorData.AIRecommendation && (
                  <div className="p-4 rounded-lg bg-yellow-50 dark:bg-yellow-950 border border-yellow-200 dark:border-yellow-800 flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium text-yellow-900 dark:text-yellow-100">Irrigation Recommended</p>
                      <p className="text-sm text-yellow-800 dark:text-yellow-200">Based on sensor readings, irrigation is needed for optimal crop growth.</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ) : sensorLoading ? (
            <Card>
              <CardContent className="flex items-center justify-center py-8">
                <Loader2 className="w-5 h-5 animate-spin text-primary" />
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="flex items-center justify-center py-8 text-muted-foreground">
                No sensor data available
              </CardContent>
            </Card>
          )}

          {/* Pump Status & Controls Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="w-5 h-5" />
                Pump & Mode Control
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Pump Status */}
              <div className="p-4 rounded-lg border border-primary/20 bg-primary/5">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Motor Status</p>
                    <p className="text-lg font-semibold">
                      {pumpStatus ? (
                        <span className="text-green-600 dark:text-green-400 flex items-center gap-2">
                          <span className="w-2 h-2 bg-green-600 dark:bg-green-400 rounded-full"></span>
                          Running
                        </span>
                      ) : (
                        <span className="text-red-600 dark:text-red-400 flex items-center gap-2">
                          <span className="w-2 h-2 bg-red-600 dark:bg-red-400 rounded-full"></span>
                          Off
                        </span>
                      )}
                    </p>
                  </div>
                  <Button
                    onClick={() => handleMotorToggle(!pumpStatus)}
                    disabled={updatingSwitch}
                    variant={pumpStatus ? "destructive" : "default"}
                    size="sm"
                  >
                    {updatingSwitch ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : pumpStatus ? (
                      "Turn Off"
                    ) : (
                      "Turn On"
                    )}
                  </Button>
                </div>
              </div>

              {/* Mode Switch */}
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/50">
                  <div className="flex items-center gap-3">
                    {cropDetails.type === "Automatic" ? (
                      <ToggleRight className="w-5 h-5 text-primary" />
                    ) : (
                      <ToggleLeft className="w-5 h-5 text-muted-foreground" />
                    )}
                    <div>
                      <p className="text-sm font-medium">Irrigation Mode</p>
                      <p className="text-xs text-muted-foreground">{cropDetails.type}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      onClick={() => handleModeSwitch("Manual")}
                      disabled={updatingSwitch || cropDetails.type === "Manual"}
                      variant={cropDetails.type === "Manual" ? "default" : "outline"}
                      size="sm"
                    >
                      Manual
                    </Button>
                    <Button
                      onClick={() => handleModeSwitch("Automatic")}
                      disabled={updatingSwitch || cropDetails.type === "Automatic"}
                      variant={cropDetails.type === "Automatic" ? "default" : "outline"}
                      size="sm"
                    >
                      Automatic
                    </Button>
                  </div>
                </div>
              </div>

              {/* Manual Choice Toggle - Only for Manual Mode */}
              {cropDetails.type === "Manual" && (
                <div className="space-y-3 pt-3 border-t">
                  <p className="text-sm font-medium">Manual Choice Control</p>
                  <div className="flex gap-2">
                    <Button
                      onClick={() => handleManualChoice(true)}
                      disabled={updatingSwitch || cropDetails.manualChoice === true}
                      variant={cropDetails.manualChoice === true ? "default" : "outline"}
                      size="sm"
                      className="flex-1"
                    >
                      Enable
                    </Button>
                    <Button
                      onClick={() => handleManualChoice(false)}
                      disabled={updatingSwitch || cropDetails.manualChoice === false}
                      variant={cropDetails.manualChoice === false ? "default" : "outline"}
                      size="sm"
                      className="flex-1"
                    >
                      Disable
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {cropDetails.manualChoice ? "Manual choice is enabled" : "Manual choice is disabled"}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      ) : selectedCrop ? (
        <Card>
          <CardContent className="flex items-center justify-center py-12 text-muted-foreground">
            Unable to load crop details
          </CardContent>
        </Card>
      ) : (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12 gap-2">
            <AlertCircle className="w-8 h-8 text-muted-foreground" />
            <p className="text-muted-foreground text-center">
              Select a crop to view real-time sensor data and control irrigation
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
