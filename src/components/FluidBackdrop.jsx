import React from 'react';

/**
 * Animated ambient blobs rendered behind the UI when the
 * "Glassmorphic Fluid" design style is active.
 */
const FluidBackdrop = () => (
  <div className="tq-fluid-backdrop" aria-hidden="true">
    <span className="tq-fluid-blob tq-fluid-blob--1" />
    <span className="tq-fluid-blob tq-fluid-blob--2" />
    <span className="tq-fluid-blob tq-fluid-blob--3" />
    <span className="tq-fluid-blob tq-fluid-blob--4" />
  </div>
);

export default FluidBackdrop;
