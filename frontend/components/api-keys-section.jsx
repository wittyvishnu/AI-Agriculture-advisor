"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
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
import { Plus, Copy, Trash2, RefreshCw, Loader2 } from "lucide-react";
import API from "@/lib/axios";
import { toast } from "react-hot-toast";
export function ApiKeysSection({ apiKeys, loading, onRefresh }) {
  const [keyName, setKeyName] = useState("");
  const [creating, setCreating] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newKey, setNewKey] = useState(null);

  // Create new key
  async function handleCreate(e) {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await API.post("/api/apikeys", { name: keyName });
      setNewKey(res.data);
      toast.success("API key created!");
      setKeyName("");
      onRefresh();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to create API key.");
    } finally {
      setCreating(false);
    }
  }

  // Delete key
  async function handleDelete(id) {
    try {
      await API.delete(`/api/apikeys/${id}`);
      toast.success("API key deleted!");
      onRefresh();
    } catch {
      toast.error("Failed to delete API key.");
    }
  }

  // Toggle active ↔ inactive
 async function handleToggle(id, currentStatus) {
  try {
    await API.put(`/api/apikeys/toggle/${id}`);
    toast.success(`API key turned ${currentStatus ? "off" : "on"}!`);
    onRefresh();
  } catch (err) {
    toast.error("Failed to update status.");
  }
}

  function copyToClipboard(text) {
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard!");
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>API Keys</CardTitle>
            <CardDescription>
              Generate and manage your API access keys
            </CardDescription>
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
                  New Key
                </Button>
              </DialogTrigger>
              <DialogContent>
                {newKey ? (
                  <>
                    <DialogHeader>
                      <DialogTitle>API Key Created</DialogTitle>
                      <DialogDescription>
                        Copy your API key now. You will not be able to see it again.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="flex flex-col gap-3">
                      <div className="flex items-center gap-2 rounded-lg border bg-muted p-3">
                        <code className="flex-1 break-all text-sm">
                          {newKey.apiKey}
                        </code>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="size-8 p-0 shrink-0"
                          onClick={() => copyToClipboard(newKey.apiKey)}
                        >
                          <Copy className="size-4" />
                          <span className="sr-only">Copy key</span>
                        </Button>
                      </div>
                    </div>
                    <DialogFooter>
                      <Button
                        onClick={() => {
                          setNewKey(null);
                          setDialogOpen(false);
                        }}
                      >
                        Done
                      </Button>
                    </DialogFooter>
                  </>
                ) : (
                  <>
                    <DialogHeader>
                      <DialogTitle>Create New API Key</DialogTitle>
                      <DialogDescription>
                        Give your key a descriptive name to identify its purpose.
                      </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleCreate}>
                      <div className="flex flex-col gap-4 py-4">
                        <div className="flex flex-col gap-2">
                          <Label htmlFor="key-name">Key Name</Label>
                          <Input
                            id="key-name"
                            placeholder="e.g. Production API"
                            value={keyName}
                            onChange={(e) => setKeyName(e.target.value)}
                            required
                          />
                        </div>
                      </div>
                      <DialogFooter>
                        <Button type="submit" disabled={creating}>
                          {creating ? (
                            <>
                              <Loader2 className="size-4 animate-spin" />
                              Creating...
                            </>
                          ) : (
                            "Create Key"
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
        {apiKeys.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <p className="text-muted-foreground">No API keys yet.</p>
            <p className="text-sm text-muted-foreground">
              Create your first API key to get started.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {apiKeys.map((apiKey) => (
                  <TableRow key={apiKey._id}>
                    <TableCell className="font-medium">{apiKey.name}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {apiKey.createdAt
                        ? new Date(apiKey.createdAt).toLocaleDateString()
                        : "N/A"}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                      <Switch
                        checked={apiKey.isActive !== false}
                        onCheckedChange={() => handleToggle(apiKey._id, apiKey.isActive !== false)}
                        aria-label="Toggle API key status"
                      />
                      <span className="text-xs text-muted-foreground">
                        {apiKey.isActive !== false ? "active" : "inactive"}
                      </span>
                    </div>
                    </TableCell>
                    <TableCell>
                  <div className="flex items-center justify-end gap-4">
                    {/* Delete */}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="size-8 p-0 text-destructive hover:text-destructive"
                      onClick={() => handleDelete(apiKey._id)}
                    >
                      <Trash2 className="size-4" />
                      <span className="sr-only">Delete key</span>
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