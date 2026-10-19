"use client";

import { QRCodeSVG } from "qrcode.react";

interface QrCodeProps {
  value: string;
  size?: number;
}

export function QrCode({ value, size = 180 }: QrCodeProps) {
  return (
    <div className="flex items-center justify-center rounded-xl bg-white p-3 shadow-md">
      <QRCodeSVG
        value={value}
        size={size}
        level="M"
        includeMargin={false}
        className="size-full"
      />
    </div>
  );
}
