"use client";

import { ResourceManager } from "../_components/ResourceManager";
import { findResource } from "../_lib/resources";

const config = findResource("grammar")!;

export default function AdminGrammarPage() {
  return <ResourceManager config={config} />;
}
