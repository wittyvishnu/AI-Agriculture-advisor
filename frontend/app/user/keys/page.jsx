"use client";

import { useEffect, useState, useCallback } from "react";
import { ApiKeysSection } from "@/components/api-keys-section.jsx";
import { CropKeysSection } from "@/components/crop-keys-section.jsx";
import API from "@/lib/axios";

export default function KeysPage() {
  const [apiKeys, setApiKeys] = useState([]);
  const [cropKeys, setCropKeys] = useState([]);
  const [loadingApi, setLoadingApi] = useState(true);
  const [loadingCrop, setLoadingCrop] = useState(true);

  const fetchApiKeys = useCallback(async () => {
    setLoadingApi(true);
    try {
      const res = await API.get("/api/apikeys");
      setApiKeys(res.data);
    } catch {
      setApiKeys([]);
    } finally {
      setLoadingApi(false);
    }
  }, []);

  const fetchCropKeys = useCallback(async () => {
    setLoadingCrop(true);
    try {
      const res = await API.get("/api/crops/keys");
      setCropKeys(res.data);
    } catch {
      setCropKeys([]);
    } finally {
      setLoadingCrop(false);
    }
  }, []);

  useEffect(() => {
    fetchApiKeys();
    fetchCropKeys();
  }, [fetchApiKeys, fetchCropKeys]);

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground text-balance">
          Keys Management
        </h1>
        <p className="text-muted-foreground mt-1">
          Manage your API keys and crop key generation
        </p>
      </div>
      <ApiKeysSection
        apiKeys={apiKeys}
        loading={loadingApi}
        onRefresh={fetchApiKeys}
      />
      <CropKeysSection
        cropKeys={cropKeys}
        loading={loadingCrop}
        onRefresh={fetchCropKeys}
      />
    </div>
  );
}
