"use client";

import { ResourceManager } from "../_components/ResourceManager";
import { findResource } from "../_lib/resources";

const config = findResource("quiz")!;

export default function AdminQuizPage() {
  return <ResourceManager config={config} />;
}
