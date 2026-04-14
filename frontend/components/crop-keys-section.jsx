"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Copy } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Trash2, RefreshCw, Loader2, Sprout } from "lucide-react";
import API from "@/lib/axios";
import { toast } from "react-hot-toast";

export function CropKeysSection({ cropKeys, loading, onRefresh }) {
  const [cropType, setCropType] = useState("Paddy");
  const [datePlanted, setDatePlanted] = useState("");
  const [automationType, setAutomationType] = useState("Manual");
  const [manualChoice, setManualChoice] = useState("");
  const [creating, setCreating] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newCrop, setNewCrop] = useState(null);

  async function handleGenerate(e) {
    e.preventDefault();
    setCreating(true);

    const payload = {
      cropType,
      datePlanted,
      type: automationType,
    };

    if (automationType === "Manual" && manualChoice) {
      payload.manualChoice = manualChoice;
    }

    try {
      const res = await API.post("/api/crops", payload);
      setNewCrop(res.data);
      toast.success("Crop created!");
      setCropType("Paddy");
      setDatePlanted("");
      setAutomationType("Manual");
      setManualChoice("");
      onRefresh();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to create crop.");
    } finally {
      setCreating(false);
    }
  }

  async function handleDelete(id) {
    try {
      await API.delete(`/api/crops/${id}`);
      toast.success("Crop deleted!");
      onRefresh();
    } catch {
      toast.error("Failed to delete crop.");
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Sprout className="size-5 text-primary" />
              Crops
            </CardTitle>
            <CardDescription>Manage your crop records</CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={onRefresh}>
              <RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">Refresh</span>
            </Button>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm">
                  <Plus className="size-4" />
                  New Crop
                </Button>
              </DialogTrigger>
              <DialogContent>
                {newCrop ? (
                  <>
                    <DialogHeader>
                      <DialogTitle>Crop Created</DialogTitle>
                      <DialogDescription>
                        New crop has been added successfully.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="rounded-lg border bg-muted p-4 space-y-2 text-sm">
                      <div><strong>Name:</strong> {newCrop.cropType}</div>
                      <div><strong>Planted:</strong> {new Date(newCrop.datePlanted).toLocaleDateString()}</div>
                      <div><strong>Days:</strong> {newCrop.cropDays || "—"}</div>
                      <div><strong>ID:</strong> <code className="text-xs">{newCrop._id}</code></div>
                    </div>
                    <DialogFooter>
                      <Button onClick={() => { setNewCrop(null); setDialogOpen(false); }}>
                        Done
                      </Button>
                    </DialogFooter>
                  </>
                ) : (
                  <>
                    <DialogHeader>
                      <DialogTitle>Create New Crop</DialogTitle>
                      <DialogDescription>
                        Add a new crop record.
                      </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleGenerate}>
                      <div className="grid gap-4 py-4">
                        <div className="grid gap-2">
                          <Label htmlFor="crop-type">Crop Name</Label>
                          <Select value={cropType} onValueChange={setCropType}>
                            <SelectTrigger id="crop-type">
                              <SelectValue placeholder="Select crop" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Paddy">Paddy</SelectItem>
                              <SelectItem value="Wheat">Wheat</SelectItem>
                              <SelectItem value="Maize">Maize</SelectItem>
                              <SelectItem value="Cotton">Cotton</SelectItem>
                              <SelectItem value="Other">Other</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="grid gap-2">
                          <Label htmlFor="date-planted">Date Planted</Label>
                          <Input
                            id="date-planted"
                            type="date"
                            value={datePlanted}
                            onChange={(e) => setDatePlanted(e.target.value)}
                            required
                          />
                        </div>

                        <div className="grid gap-2">
                          <Label htmlFor="automation-type">Mode</Label>
                          <Select value={automationType} onValueChange={setAutomationType}>
                            <SelectTrigger id="automation-type">
                              <SelectValue placeholder="Select mode" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Manual">Manual</SelectItem>
                              <SelectItem value="Automatic">Automatic</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        {automationType === "Manual" && (
                          <div className="grid gap-2">
                            <Label htmlFor="manual-choice">Manual Action</Label>
                            <Select value={manualChoice} onValueChange={setManualChoice}>
                              <SelectTrigger id="manual-choice">
                                <SelectValue placeholder="Select action" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="pesticide">Pesticide</SelectItem>
                                <SelectItem value="fertilizer">Fertilizer</SelectItem>
                                <SelectItem value="irrigation">Irrigation</SelectItem>
                                <SelectItem value="weeding">Weeding</SelectItem>
                                <SelectItem value="monitoring">Monitoring</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        )}
                      </div>

                      <DialogFooter>
                        <Button type="submit" disabled={creating}>
                          {creating ? (
                            <>
                              <Loader2 className="size-4 animate-spin mr-2" />
                              Creating...
                            </>
                          ) : (
                            "Create Crop"
                          )}
                        </Button>
                      </DialogFooter>
                    </form>
                  </>
                )}
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        {cropKeys.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <p className="text-muted-foreground">No crops added yet.</p>
            <p className="text-sm text-muted-foreground">
              Create your first crop to begin.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
  <TableHeader>
    <TableRow>
      <TableHead>Crop ID</TableHead>
      <TableHead>Crop Name</TableHead>
      <TableHead>Planted On</TableHead>
      <TableHead>Crop Days</TableHead>
      <TableHead className="text-right">Actions</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    {cropKeys.map((crop) => {
      const cropId = crop._id || crop.id || "—";
      return (
        <TableRow key={cropId}>
          <TableCell className="font-mono text-xs text-muted-foreground">
            <div className="flex items-center gap-2">
              <span className="truncate max-w-[140px]">{cropId}</span>
              {cropId !== "—" && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-6"
                  onClick={() => {
                    navigator.clipboard.writeText(cropId);
                    toast.success("Crop ID copied!");
                  }}
                >
                  <Copy className="size-3.5" />
                  <span className="sr-only">Copy Crop ID</span>
                </Button>
              )}
            </div>
          </TableCell>
          <TableCell className="font-medium">{crop.cropType || "—"}</TableCell>
          <TableCell>
            {crop.datePlanted
              ? new Date(crop.datePlanted).toLocaleDateString()
              : "—"}
          </TableCell>
          <TableCell>{crop.cropDays ?? "—"}</TableCell>
          <TableCell>
            <div className="flex justify-end">
              <Button
                variant="ghost"
                size="sm"
                className="size-8 p-0 text-destructive hover:text-destructive"
                onClick={() => handleDelete(crop._id || crop.id)}
              >
                <Trash2 className="size-4" />
                <span className="sr-only">Delete</span>
              </Button>
            </div>
          </TableCell>
        </TableRow>
      );
    })}
  </TableBody>
</Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}