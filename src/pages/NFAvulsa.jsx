import React from 'react';

export default function NFAvulsa() {
  return (
    <div className="h-screen flex flex-col bg-[#1a1d2e]">
      {/* Header */}
      <div className="bg-[#252938] border-b border-[#2d3348] px-8 py-6">
        <h1 className="text-3xl font-bold text-white">NF Avulsa</h1>
      </div>

      {/* Iframe Container */}
      <div className="flex-1 overflow-hidden">
        <iframe
          src="https://sosnotaavulsa.base44.app/"
          className="w-full h-full border-0"
          title="NF Avulsa - SOS Cidadão"
          allow="fullscreen"
        />
      </div>
    </div>
  );
}