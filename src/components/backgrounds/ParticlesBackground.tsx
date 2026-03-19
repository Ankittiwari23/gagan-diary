"use client";

import React, { useEffect, useMemo, useState } from "react";
import Particles, { initParticlesEngine } from "@tsparticles/react";
import { loadSlim } from "@tsparticles/slim";
import type { ISourceOptions } from "@tsparticles/engine";

interface ParticlesBackgroundProps {
  config: ISourceOptions;
  id: string;
}

export default function ParticlesBackground({
  config,
  id,
}: ParticlesBackgroundProps) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    initParticlesEngine(async (engine) => {
      await loadSlim(engine);
    }).then(() => setReady(true));
  }, []);

  const options = useMemo(() => config, [config]);

  if (!ready) return null;

  return (
    <Particles
      id={id}
      options={options}
      className="absolute inset-0 z-0"
    />
  );
}
