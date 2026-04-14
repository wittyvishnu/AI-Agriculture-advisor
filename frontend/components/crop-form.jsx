"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Loader2, Plus } from "lucide-react";
import API from "@/lib/axios";
import { toast } from "react-hot-toast";

export function CropForm({ onCropCreated }) {
  const [name, setName] = useState("");
  const [variety, setVariety] = useState("");
  const [area, setArea] = useState("");
  const [type, setType] = useState("Manual");
  const [manualChoice, setManualChoice] = useState("pesticide");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await API.post("/api/crops", {
        name,
        variety,
        area: parseFloat(area),
        type,
        ...(type === "Manual" && { manualChoice }),
      });
      toast.success("Crop created successfully!");
      setName("");
      setVariety("");
      setArea("");
      setType("Manual");
      setManualChoice("pesticide");
      onCropCreated();
    } catch (err) {
      const errorMessage =
        err?.response?.data?.message || "Failed to create crop.";
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Add New Crop</CardTitle>
        <CardDescription>
          Register a new crop for advisory management
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor="crop-name">Crop Name</Label>
              <Input
                id="crop-name"
                placeholder="e.g. Tomato Rani"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="variety">Variety</Label>
              <Input
                id="variety"
                placeholder="e.g. Hybrid"
                value={variety}
                onChange={(e) => setVariety(e.target.value)}
                required
              />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="flex flex-col gap-2">
              <Label htmlFor="area">Area (acres)</Label>
              <Input
                id="area"
                type="number"
                step="0.1"
                placeholder="e.g. 2.5"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                required
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label>Type</Label>
              <Select value={type} onValueChange={setType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Manual">Manual</SelectItem>
                  <SelectItem value="Automatic">Automatic</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {type === "Manual" && (
              <div className="flex flex-col gap-2">
                <Label>Manual Choice</Label>
                <Select value={manualChoice} onValueChange={setManualChoice}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pesticide">Pesticide</SelectItem>
                    <SelectItem value="fertilizer">Fertilizer</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
          <Button type="submit" disabled={loading} className="w-full sm:w-auto self-end">
            {loading ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Creating...
              </>
            ) : (
              <>
                <Plus className="size-4" />
                Add Crop
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
