"use client";

import { ResourceManager } from "../_components/ResourceManager";
import { findResource } from "../_lib/resources";

const config = findResource("vocabulary")!;

export default function AdminVocabularyPage() {
  return <ResourceManager config={config} />;
}
