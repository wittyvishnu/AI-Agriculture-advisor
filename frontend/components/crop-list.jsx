"use client";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { RefreshCw, ToggleLeft, Pencil, Trash2 } from "lucide-react";
import API from "@/lib/axios";
import { toast } from "react-hot-toast";
import { useState } from "react";

export function CropList({ crops, loading, onRefresh }) {
  const [editingId, setEditingId] = useState(null);
  const [editChoice, setEditChoice] = useState("pesticide");

  async function handleToggle(id) {
    try {
      await API.put(`/api/crops/toggle/${id}`);
      toast.success("Crop type toggled!");
      onRefresh();
    } catch {
      toast.error("Failed to toggle crop type.");
    }
  }

  async function handleUpdateManual(id) {
    try {
      await API.put(`/api/crops/manual/${id}`, { manualChoice: editChoice });
      toast.success("Manual choice updated!");
      setEditingId(null);
      onRefresh();
    } catch {
      toast.error("Failed to update manual choice.");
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
            <CardTitle>Your Crops</CardTitle>
            <CardDescription>
              Manage your registered crops
            </CardDescription>
          </div>
          <Button variant="outline" size="sm" onClick={onRefresh}>
            <RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {crops.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <p className="text-muted-foreground">No crops added yet.</p>
            <p className="text-sm text-muted-foreground">
              Use the form above to add your first crop.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Variety</TableHead>
                  <TableHead>Area</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Manual Choice</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {crops.map((crop) => (
                  <TableRow key={crop._id}>
                    <TableCell className="font-medium">{crop.name}</TableCell>
                    <TableCell>{crop.variety}</TableCell>
                    <TableCell>{crop.area} acres</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          crop.type === "Manual" ? "default" : "secondary"
                        }
                      >
                        {crop.type}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {editingId === crop._id ? (
                        <div className="flex items-center gap-2">
                          <Select
                            value={editChoice}
                            onValueChange={setEditChoice}
                          >
                            <SelectTrigger className="h-8 w-[130px]">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="pesticide">
                                Pesticide
                              </SelectItem>
                              <SelectItem value="fertilizer">
                                Fertilizer
                              </SelectItem>
                            </SelectContent>
                          </Select>
                          <Button
                            size="sm"
                            onClick={() => handleUpdateManual(crop._id)}
                          >
                            Save
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setEditingId(null)}
                          >
                            Cancel
                          </Button>
                        </div>
                      ) : (
                        <span className="text-muted-foreground">
                          {crop.type === "Manual"
                            ? crop.manualChoice || "N/A"
                            : "Auto"}
                        </span>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="size-8 p-0"
                          onClick={() => handleToggle(crop._id)}
                          title="Toggle type"
                        >
                          <ToggleLeft className="size-4" />
                          <span className="sr-only">Toggle type</span>
                        </Button>
                        {crop.type === "Manual" && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="size-8 p-0"
                            onClick={() => {
                              setEditingId(crop._id);
                              setEditChoice(crop.manualChoice || "pesticide");
                            }}
                            title="Edit manual choice"
                          >
                            <Pencil className="size-4" />
                            <span className="sr-only">Edit manual choice</span>
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          className="size-8 p-0 text-destructive hover:text-destructive"
                          onClick={() => handleDelete(crop._id)}
                          title="Delete crop"
                        >
                          <Trash2 className="size-4" />
                          <span className="sr-only">Delete crop</span>
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
